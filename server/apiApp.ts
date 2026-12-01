import express, { Request, Response, NextFunction, Express, Router } from 'express';
import crypto from 'crypto';
import {
  StoredMessage,
  StoredReview,
  isPersistentDbConfigured,
  getPersistentSigningKey,
  isTokenRevoked,
  revokeTokenJti,
  getClaimedAdminCredential,
  setClaimedAdminCredential,
  getStoredPortfolio,
  saveStoredPortfolio,
  getStoredReviews,
  saveStoredReviews,
  getStoredMessages,
  saveStoredMessages,
} from './store.js';

export type { StoredMessage, StoredReview };

interface RateLimitRecord {
  count: number;
  resetAt: number;
}

const DEFAULT_ADMIN_EMAILS = new Set([
  'info.iamabubakkar@gmail.com',
  'iamabubakkarr@gmail.com',
]);

const SAFE_RASTER_DATA_URL = /^data:image\/(jpeg|jpg|png|webp);base64,[A-Za-z0-9+/=]+$/;
const MAX_AVATAR_DATA_URL_LENGTH = 240_000;
const SESSION_TTL_MS = 12 * 60 * 60 * 1000; // 12 hours
const MAX_LOGIN_ATTEMPTS = 12;
const RATE_WINDOW_MS = 5 * 60 * 1000; // 5 minutes
const MAX_REVIEW_SUBMISSIONS = 6;
const REVIEW_RATE_WINDOW_MS = 15 * 60 * 1000; // 15 minutes

// Ephemeral fallback signing key for local/preview runs when neither DB nor env vars are configured
const EPHEMERAL_FALLBACK_KEY = crypto.randomBytes(32).toString('hex');

function isVercelRuntime(): boolean {
  return Boolean(process.env.VERCEL);
}

function sanitizeReviewAvatar(raw: unknown): string {
  if (typeof raw !== 'string') return '';
  const trimmed = raw.trim();
  if (!trimmed) return '';
  if (trimmed.length <= MAX_AVATAR_DATA_URL_LENGTH && SAFE_RASTER_DATA_URL.test(trimmed)) {
    return trimmed;
  }
  if (trimmed.length <= 500) {
    try {
      const parsed = new URL(trimmed);
      if (parsed.protocol === 'https:') {
        return parsed.toString();
      }
    } catch {
      return '';
    }
  }
  return '';
}

function hashPassword(password: string, saltHex?: string): { hashHex: string; saltHex: string } {
  const salt = saltHex || crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return { hashHex: derived, saltHex: salt };
}

function verifyEnvPasscode(input: string, expected: string): boolean {
  const inputDigest = crypto.createHash('sha256').update(input).digest();
  const expectedDigest = crypto.createHash('sha256').update(expected).digest();
  return crypto.timingSafeEqual(inputDigest, expectedDigest);
}

function verifyClaimedPassword(input: string, saltHex: string, storedHashHex: string): boolean {
  const derived = crypto.scryptSync(input, saltHex, 64);
  const stored = Buffer.from(storedHashHex, 'hex');
  if (derived.length !== stored.length) return false;
  return crypto.timingSafeEqual(derived, stored);
}

function stripOuterQuotes(raw: string): string {
  const trimmed = raw.trim();
  if (
    (trimmed.startsWith('"') && trimmed.endsWith('"')) ||
    (trimmed.startsWith("'") && trimmed.endsWith("'"))
  ) {
    return trimmed.slice(1, -1).trim();
  }
  return trimmed;
}

function getEnvPasscode(): string {
  const primary = stripOuterQuotes(process.env.PORTFOLIO_ADMIN_PASSWORD || '');
  if (primary) return primary;
  // On Vercel, also support ADMIN_PASSCODE in case the user configured that variable name
  if (isVercelRuntime()) {
    return stripOuterQuotes(process.env.ADMIN_PASSCODE || '');
  }
  return '';
}

async function resolveSigningKey(): Promise<string> {
  const explicit = stripOuterQuotes(process.env.SESSION_SECRET || '');
  if (explicit.length >= 16) return explicit;
  const envPass = getEnvPasscode();
  if (envPass.length > 0) {
    return crypto.createHash('sha256').update(`portfolio-session:${envPass}`).digest('hex');
  }
  return getPersistentSigningKey(EPHEMERAL_FALLBACK_KEY);
}

function isAllowedAdminEmail(rawEmail: unknown): boolean {
  if (typeof rawEmail !== 'string') return false;
  const normalized = rawEmail.trim().toLowerCase();
  if (!normalized) return false;
  const primaryEnvEmail = stripOuterQuotes(process.env.PORTFOLIO_ADMIN_EMAIL || '').toLowerCase();
  const legacyEnvEmail = isVercelRuntime()
    ? stripOuterQuotes(process.env.ADMIN_EMAIL || '').toLowerCase()
    : '';
  if (primaryEnvEmail && normalized === primaryEnvEmail) return true;
  if (legacyEnvEmail && normalized === legacyEnvEmail) return true;
  return DEFAULT_ADMIN_EMAILS.has(normalized);
}

async function signSessionToken(email: string): Promise<string> {
  const key = await resolveSigningKey();
  const payload = {
    sub: email,
    jti: crypto.randomBytes(16).toString('hex'),
    exp: Date.now() + SESSION_TTL_MS,
  };
  const encodedPayload = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const signature = crypto
    .createHmac('sha256', key)
    .update(encodedPayload)
    .digest('base64url');
  return `${encodedPayload}.${signature}`;
}

async function verifySignedToken(
  token: string | null
): Promise<{ valid: boolean; email?: string; jti?: string }> {
  if (!token) return { valid: false };
  const parts = token.split('.');
  if (parts.length !== 2) return { valid: false };
  const [encodedPayload, providedSig] = parts;
  if (!encodedPayload || !providedSig) return { valid: false };

  const key = await resolveSigningKey();
  const expectedSig = crypto
    .createHmac('sha256', key)
    .update(encodedPayload)
    .digest('base64url');

  const providedBuf = Buffer.from(providedSig);
  const expectedBuf = Buffer.from(expectedSig);
  if (providedBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(providedBuf, expectedBuf)) {
    return { valid: false };
  }

  try {
    const parsed = JSON.parse(Buffer.from(encodedPayload, 'base64url').toString('utf8')) as {
      sub?: string;
      jti?: string;
      exp?: number;
    };
    if (
      typeof parsed.sub !== 'string' ||
      typeof parsed.jti !== 'string' ||
      typeof parsed.exp !== 'number'
    ) {
      return { valid: false };
    }
    if (Date.now() > parsed.exp) return { valid: false };
    if (await isTokenRevoked(parsed.jti)) return { valid: false };
    return { valid: true, email: parsed.sub, jti: parsed.jti };
  } catch {
    return { valid: false };
  }
}

const loginAttempts = new Map<string, RateLimitRecord>();
const reviewSubmissions = new Map<string, RateLimitRecord>();

export function createApiRouter(): Router {
  const router = express.Router();

  const extractBearerToken = (req: Request): string | null => {
    const auth = req.headers.authorization;
    if (!auth || !auth.startsWith('Bearer ')) return null;
    const token = auth.slice(7).trim();
    return token.length > 0 ? token : null;
  };

  const checkRateLimit = (ip: string): boolean => {
    const now = Date.now();
    const record = loginAttempts.get(ip);
    if (!record || now > record.resetAt) {
      loginAttempts.set(ip, { count: 1, resetAt: now + RATE_WINDOW_MS });
      return true;
    }
    if (record.count >= MAX_LOGIN_ATTEMPTS) {
      return false;
    }
    record.count += 1;
    return true;
  };

  const checkReviewRateLimit = (ip: string): boolean => {
    const now = Date.now();
    const record = reviewSubmissions.get(ip);
    if (!record || now > record.resetAt) {
      reviewSubmissions.set(ip, { count: 1, resetAt: now + REVIEW_RATE_WINDOW_MS });
      return true;
    }
    if (record.count >= MAX_REVIEW_SUBMISSIONS) {
      return false;
    }
    record.count += 1;
    return true;
  };

  const requireAdmin = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const verification = await verifySignedToken(extractBearerToken(req));
      if (!verification.valid) {
        return res.status(401).json({ error: 'Authentication required.' });
      }
      next();
    } catch {
      return res.status(401).json({ error: 'Authentication required.' });
    }
  };

  // Health check endpoint
  router.get('/health', (_req, res) => {
    res.json({
      status: 'ok',
      databaseConnected: isPersistentDbConfigured(),
      timestamp: new Date().toISOString(),
    });
  });

  // Admin auth status endpoint (does not expose secrets)
  router.get('/admin/status', async (req, res) => {
    try {
      const hasEnvPasscode = getEnvPasscode().length > 0;
      const claimed = hasEnvPasscode ? null : await getClaimedAdminCredential();
      const configured = hasEnvPasscode || claimed !== null;
      const verification = await verifySignedToken(extractBearerToken(req));
      res.json({
        configured,
        requiresSetup: !configured,
        managedByEnv: hasEnvPasscode,
        onVercel: isVercelRuntime(),
        databaseConnected: isPersistentDbConfigured(),
        authenticated: verification.valid,
      });
    } catch {
      res.status(500).json({ error: 'Unable to check server status right now.' });
    }
  });

  // One-time first-run password setup (locked permanently once claimed or when env password is set)
  router.post('/admin/setup', async (req, res) => {
    try {
      const existingClaimed = await getClaimedAdminCredential();
      if (getEnvPasscode().length > 0 || existingClaimed !== null) {
        return res.status(403).json({ error: 'Admin password is already configured. Please sign in.' });
      }

      const { email, password } = req.body || {};
      if (!isAllowedAdminEmail(email)) {
        return res.status(403).json({ error: 'Please use an authorized owner email address.' });
      }

      if (typeof password !== 'string' || password.trim().length < 6 || password.length > 128) {
        return res.status(400).json({ error: 'Password must be between 6 and 128 characters.' });
      }

      const normalizedEmail = String(email).trim().toLowerCase();
      const hashed = hashPassword(password.trim());
      await setClaimedAdminCredential({
        email: normalizedEmail,
        ...hashed,
      });

      const token = await signSessionToken(normalizedEmail);
      return res.status(201).json({ success: true, token, email: normalizedEmail });
    } catch {
      return res.status(500).json({ error: 'Unable to save password right now. Please try again.' });
    }
  });

  // Normal Email + Password Admin login endpoint
  router.post('/admin/login', async (req, res) => {
    try {
      const clientIp = req.ip || 'unknown';
      if (!checkRateLimit(clientIp)) {
        return res.status(429).json({ error: 'Too many login attempts. Please wait a few minutes.' });
      }

      const { email, password } = req.body || {};
      if (typeof email !== 'string' || !email.trim()) {
        return res.status(400).json({ error: 'Email address is required.' });
      }
      if (typeof password !== 'string' || password.length === 0 || password.length > 128) {
        return res.status(400).json({ error: 'Password is required.' });
      }

      const normalizedEmail = email.trim().toLowerCase();
      const envPasscode = getEnvPasscode();
      const claimed = envPasscode ? null : await getClaimedAdminCredential();

      if (!envPasscode && !claimed) {
        return res.status(409).json({
          error:
            isVercelRuntime() && !isPersistentDbConfigured()
              ? 'Please connect Upstash Redis in Vercel Storage or add PORTFOLIO_ADMIN_PASSWORD in Vercel Environment Variables and redeploy.'
              : 'Initial password setup is required first.',
        });
      }

      const emailAllowed = envPasscode
        ? isAllowedAdminEmail(normalizedEmail)
        : claimed !== null && normalizedEmail === claimed.email;

      let passwordValid = false;
      if (envPasscode.length > 0) {
        passwordValid = verifyEnvPasscode(password.trim(), envPasscode);
      } else if (claimed) {
        passwordValid = verifyClaimedPassword(password.trim(), claimed.saltHex, claimed.hashHex);
      }

      if (!emailAllowed || !passwordValid) {
        return res.status(401).json({
          error: envPasscode
            ? 'Invalid email or password. Enter the exact password saved in PORTFOLIO_ADMIN_PASSWORD (Vercel Environment Variables).'
            : 'Invalid email or password.',
        });
      }

      loginAttempts.delete(clientIp);
      const token = await signSessionToken(normalizedEmail);
      return res.json({ success: true, token, email: normalizedEmail });
    } catch {
      return res.status(500).json({ error: 'Unable to complete sign-in right now.' });
    }
  });

  // Protected: Change password while signed in (when using claimed server/DB credential)
  router.post('/admin/change-password', requireAdmin, async (req, res) => {
    try {
      if (getEnvPasscode().length > 0) {
        return res.status(400).json({
          error:
            'Password is managed by PORTFOLIO_ADMIN_PASSWORD in Environment Variables. Update it there to change your password.',
        });
      }
      const claimed = await getClaimedAdminCredential();
      if (!claimed) {
        return res.status(409).json({ error: 'No admin password configured yet.' });
      }

      const { currentPassword, newPassword } = req.body || {};
      if (typeof currentPassword !== 'string' || !currentPassword) {
        return res.status(400).json({ error: 'Current password is required.' });
      }
      if (typeof newPassword !== 'string' || newPassword.trim().length < 6 || newPassword.length > 128) {
        return res.status(400).json({ error: 'New password must be between 6 and 128 characters.' });
      }

      const valid = verifyClaimedPassword(currentPassword.trim(), claimed.saltHex, claimed.hashHex);
      if (!valid) {
        return res.status(401).json({ error: 'Current password is incorrect.' });
      }

      const updated = hashPassword(newPassword.trim());
      await setClaimedAdminCredential({
        email: claimed.email,
        ...updated,
      });

      const previous = await verifySignedToken(extractBearerToken(req));
      if (previous.jti) {
        await revokeTokenJti(previous.jti);
      }

      const token = await signSessionToken(claimed.email);
      return res.json({ success: true, token });
    } catch {
      return res.status(500).json({ error: 'Unable to update password right now.' });
    }
  });

  // Admin logout endpoint
  router.post('/admin/logout', async (req, res) => {
    try {
      const verification = await verifySignedToken(extractBearerToken(req));
      if (verification.jti) {
        await revokeTokenJti(verification.jti);
      }
    } catch {
      // Non-fatal
    }
    return res.json({ success: true });
  });

  // Public portfolio data fetch
  router.get('/portfolio', async (_req, res) => {
    try {
      const portfolio = await getStoredPortfolio();
      res.json({ portfolio });
    } catch {
      res.status(500).json({ error: 'Unable to load portfolio data.' });
    }
  });

  // Protected: Save portfolio updates (Owner only)
  router.put('/portfolio', requireAdmin, async (req, res) => {
    try {
      const body = req.body;
      if (!body || typeof body !== 'object' || !body.personal || !Array.isArray(body.experience)) {
        return res.status(400).json({ error: 'Invalid portfolio payload.' });
      }
      const nextPayload = {
        personal: body.personal,
        experience: Array.isArray(body.experience) ? body.experience.slice(0, 30) : [],
        education: Array.isArray(body.education) ? body.education.slice(0, 20) : [],
        certifications: Array.isArray(body.certifications) ? body.certifications.slice(0, 40) : [],
        skills: Array.isArray(body.skills) ? body.skills.slice(0, 20) : [],
        activities: Array.isArray(body.activities) ? body.activities.slice(0, 40) : [],
        hobbies: Array.isArray(body.hobbies) ? body.hobbies.slice(0, 20) : [],
        aiConfig: body.aiConfig || {},
        theme: body.theme || {},
        updatedAt: new Date().toISOString(),
      };
      await saveStoredPortfolio(nextPayload);
      return res.json({ success: true, persisted: isPersistentDbConfigured() });
    } catch {
      return res.status(500).json({ error: 'Unable to save portfolio updates.' });
    }
  });

  // Public contact form submission endpoint
  router.post('/contact', async (req, res) => {
    try {
      const { name, email, subject, message, category } = req.body || {};
      if (
        typeof name !== 'string' ||
        typeof email !== 'string' ||
        typeof message !== 'string' ||
        !name.trim() ||
        !email.trim() ||
        !message.trim()
      ) {
        return res.status(400).json({ error: 'Name, email, and message are required.' });
      }

      const trimmedEmail = email.trim();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail) || trimmedEmail.length > 254) {
        return res.status(400).json({ error: 'Please provide a valid email address.' });
      }

      const newMessage: StoredMessage = {
        id: 'msg-' + Date.now() + '-' + crypto.randomBytes(3).toString('hex'),
        name: name.trim().slice(0, 120),
        email: trimmedEmail,
        subject:
          typeof subject === 'string' && subject.trim()
            ? subject.trim().slice(0, 160)
            : 'Portfolio Inquiry',
        message: message.trim().slice(0, 4000),
        category:
          typeof category === 'string' && category.trim() ? category.trim().slice(0, 60) : 'General',
        createdAt: new Date().toISOString(),
        read: false,
        starred: false,
      };

      const messages = await getStoredMessages();
      const next = [newMessage, ...messages].slice(0, 250);
      await saveStoredMessages(next);

      return res.status(201).json({ success: true, message: newMessage });
    } catch {
      return res.status(500).json({ error: 'Unable to process message right now.' });
    }
  });

  // Protected: Fetch contact messages (Owner only)
  router.get('/contact/messages', requireAdmin, async (_req, res) => {
    try {
      const messages = await getStoredMessages();
      res.json({ messages });
    } catch {
      res.status(500).json({ error: 'Unable to load messages.' });
    }
  });

  // Protected: Update message read/starred state (Owner only)
  router.patch('/contact/messages/:id', requireAdmin, async (req, res) => {
    try {
      const messages = await getStoredMessages();
      const target = messages.find((m) => m.id === req.params.id);
      if (!target) {
        return res.status(404).json({ error: 'Message not found.' });
      }
      if (typeof req.body?.read === 'boolean') {
        target.read = req.body.read;
      }
      if (typeof req.body?.starred === 'boolean') {
        target.starred = req.body.starred;
      }
      await saveStoredMessages(messages);
      return res.json({ success: true, message: target });
    } catch {
      return res.status(500).json({ error: 'Unable to update message.' });
    }
  });

  // Protected: Delete message (Owner only)
  router.delete('/contact/messages/:id', requireAdmin, async (req, res) => {
    try {
      const messages = await getStoredMessages();
      const next = messages.filter((m) => m.id !== req.params.id);
      if (next.length === messages.length) {
        return res.status(404).json({ error: 'Message not found.' });
      }
      await saveStoredMessages(next);
      return res.json({ success: true });
    } catch {
      return res.status(500).json({ error: 'Unable to delete message.' });
    }
  });

  // Public: Fetch ONLY approved reviews for profile display
  router.get('/reviews', async (_req, res) => {
    try {
      const reviews = await getStoredReviews();
      const approvedReviews = reviews.filter((r) => r.approved === true);
      return res.json({ reviews: approvedReviews });
    } catch {
      return res.status(500).json({ error: 'Unable to load reviews.' });
    }
  });

  // Public: Submit a new visitor review (always stored as pending approval)
  router.post('/reviews', async (req, res) => {
    try {
      const clientIp = req.ip || 'unknown';
      if (!checkReviewRateLimit(clientIp)) {
        return res
          .status(429)
          .json({ error: 'Too many review submissions. Please try again later.' });
      }

      const { name, role, company, avatarUrl, rating, comment } = req.body || {};
      if (
        typeof name !== 'string' ||
        typeof comment !== 'string' ||
        !name.trim() ||
        !comment.trim()
      ) {
        return res.status(400).json({ error: 'Name and review comment are required.' });
      }

      const trimmedComment = comment.trim();
      if (trimmedComment.length < 10) {
        return res
          .status(400)
          .json({ error: 'Please write at least 10 characters for your review.' });
      }

      const parsedRating = Number(rating);
      const safeRating = Number.isFinite(parsedRating)
        ? Math.min(5, Math.max(1, Math.round(parsedRating)))
        : 5;
      const safeAvatarUrl = sanitizeReviewAvatar(avatarUrl);

      const newReview: StoredReview = {
        id: 'rev-' + Date.now() + '-' + crypto.randomBytes(3).toString('hex'),
        name: name.trim().slice(0, 100),
        role:
          typeof role === 'string' && role.trim() ? role.trim().slice(0, 100) : 'Client / Colleague',
        company: typeof company === 'string' ? company.trim().slice(0, 100) : '',
        avatarUrl: safeAvatarUrl || undefined,
        rating: safeRating,
        comment: trimmedComment.slice(0, 1500),
        approved: false, // Server-enforced: never publicly visible until owner approves
        createdAt: new Date().toISOString(),
      };

      const reviews = await getStoredReviews();
      const next = [newReview, ...reviews].slice(0, 250);
      await saveStoredReviews(next);

      return res.status(201).json({ success: true, review: newReview });
    } catch {
      return res.status(500).json({ error: 'Unable to submit review right now.' });
    }
  });

  // Protected: Fetch all reviews including pending ones (Owner only)
  router.get('/admin/reviews', requireAdmin, async (_req, res) => {
    try {
      const reviews = await getStoredReviews();
      return res.json({ reviews });
    } catch {
      return res.status(500).json({ error: 'Unable to load reviews.' });
    }
  });

  // Protected: Approve or hide a review (Owner only)
  router.patch('/admin/reviews/:id', requireAdmin, async (req, res) => {
    try {
      const reviews = await getStoredReviews();
      const target = reviews.find((r) => r.id === req.params.id);
      if (!target) {
        return res.status(404).json({ error: 'Review not found.' });
      }
      if (typeof req.body?.approved !== 'boolean') {
        return res.status(400).json({ error: 'Boolean approved status is required.' });
      }
      target.approved = req.body.approved;
      await saveStoredReviews(reviews);
      return res.json({ success: true, review: target });
    } catch {
      return res.status(500).json({ error: 'Unable to update review.' });
    }
  });

  // Protected: Delete a review (Owner only)
  router.delete('/admin/reviews/:id', requireAdmin, async (req, res) => {
    try {
      const reviews = await getStoredReviews();
      const next = reviews.filter((r) => r.id !== req.params.id);
      if (next.length === reviews.length) {
        return res.status(404).json({ error: 'Review not found.' });
      }
      await saveStoredReviews(next);
      return res.json({ success: true });
    } catch {
      return res.status(500).json({ error: 'Unable to delete review.' });
    }
  });

  return router;
}

export function createApiApp(options?: { mountAtRootToo?: boolean }): Express {
  const app = express();

  app.set('trust proxy', 1);
  app.use(express.json({ limit: '4mb' }));

  const router = createApiRouter();
  app.use('/api', router);
  if (options?.mountAtRootToo) {
    // Fallback for serverless environments that strip the /api prefix before invoking the handler
    app.use('/', router);
  }

  return app;
}
