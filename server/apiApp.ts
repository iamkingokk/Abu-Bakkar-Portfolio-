import express, { Request, Response, NextFunction, Express, Router } from 'express';
import crypto from 'crypto';

export interface StoredMessage {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  category: string;
  createdAt: string;
  read: boolean;
  starred: boolean;
}

export interface StoredReview {
  id: string;
  name: string;
  role: string;
  company: string;
  avatarUrl?: string;
  rating: number;
  comment: string;
  approved: boolean;
  createdAt: string;
}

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

// Ephemeral fallback signing key for local/preview runs when SESSION_SECRET & password env are unset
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

function getSigningKey(): string {
  const explicit = stripOuterQuotes(process.env.SESSION_SECRET || '');
  if (explicit.length >= 16) return explicit;
  const envPass = getEnvPasscode();
  if (envPass.length > 0) {
    return crypto.createHash('sha256').update(`portfolio-session:${envPass}`).digest('hex');
  }
  return EPHEMERAL_FALLBACK_KEY;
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

function signSessionToken(email: string): string {
  const payload = {
    sub: email,
    jti: crypto.randomBytes(16).toString('hex'),
    exp: Date.now() + SESSION_TTL_MS,
  };
  const encodedPayload = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const signature = crypto
    .createHmac('sha256', getSigningKey())
    .update(encodedPayload)
    .digest('base64url');
  return `${encodedPayload}.${signature}`;
}

function verifySignedToken(
  token: string | null,
  revokedJtis: Set<string>
): { valid: boolean; email?: string; jti?: string } {
  if (!token) return { valid: false };
  const parts = token.split('.');
  if (parts.length !== 2) return { valid: false };
  const [encodedPayload, providedSig] = parts;
  if (!encodedPayload || !providedSig) return { valid: false };

  const expectedSig = crypto
    .createHmac('sha256', getSigningKey())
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
    if (revokedJtis.has(parsed.jti)) return { valid: false };
    return { valid: true, email: parsed.sub, jti: parsed.jti };
  } catch {
    return { valid: false };
  }
}

// Module-level state persists cleanly across dev/prod server lifetime
let savedPortfolioPayload: Record<string, unknown> | null = null;
const contactMessages: StoredMessage[] = [];
const reviewsStore: StoredReview[] = [
  {
    id: 'rev-seed-1',
    name: 'Mahmudul Hasan',
    role: 'Operations Manager',
    company: 'SpeedNet Khulna',
    rating: 5,
    comment:
      'Abu Bakkar handles networking setups, optical fiber jointing, CRM billing, and server tools with remarkable calm and reliability. Our monthly reporting and client support turnaround improved noticeably under his coordination.',
    approved: true,
    createdAt: '2025-10-18T10:00:00.000Z',
  },
  {
    id: 'rev-seed-2',
    name: 'Tanvir Ahmed',
    role: 'Executive Committee Member',
    company: "Bangladeshi Students' Organization Malaysia",
    rating: 5,
    comment:
      'A dependable leader and creative problem solver. Whether designing event visuals in Illustrator and Photoshop, editing highlight videos, or coordinating campus teams, he always delivers clean work on time.',
    approved: true,
    createdAt: '2025-08-12T14:30:00.000Z',
  },
];

let claimedAdminCredential: { email: string; saltHex: string; hashHex: string } | null = null;
const revokedJtis = new Set<string>();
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

  const requireAdmin = (req: Request, res: Response, next: NextFunction) => {
    const verification = verifySignedToken(extractBearerToken(req), revokedJtis);
    if (!verification.valid) {
      return res.status(401).json({ error: 'Authentication required.' });
    }
    next();
  };

  // Health check endpoint
  router.get('/health', (_req, res) => {
    res.json({
      status: 'ok',
      timestamp: new Date().toISOString(),
    });
  });

  // Admin auth status endpoint (does not expose secrets)
  router.get('/admin/status', (req, res) => {
    const hasEnvPasscode = getEnvPasscode().length > 0;
    const configured = hasEnvPasscode || claimedAdminCredential !== null;
    const verification = verifySignedToken(extractBearerToken(req), revokedJtis);
    res.json({
      configured,
      requiresSetup: !configured,
      managedByEnv: hasEnvPasscode,
      onVercel: isVercelRuntime(),
      authenticated: verification.valid,
    });
  });

  // One-time first-run password setup (locked permanently once claimed or when env password is set)
  router.post('/admin/setup', (req, res) => {
    if (getEnvPasscode().length > 0 || claimedAdminCredential !== null) {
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
    claimedAdminCredential = {
      email: normalizedEmail,
      ...hashed,
    };

    const token = signSessionToken(normalizedEmail);
    return res.status(201).json({ success: true, token, email: normalizedEmail });
  });

  // Normal Email + Password Admin login endpoint
  router.post('/admin/login', (req, res) => {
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

    if (!envPasscode && !claimedAdminCredential) {
      return res.status(409).json({
        error: isVercelRuntime()
          ? 'Please add PORTFOLIO_ADMIN_PASSWORD in Vercel Project Settings → Environment Variables and redeploy.'
          : 'Initial password setup is required first.',
      });
    }

    const emailAllowed = envPasscode
      ? isAllowedAdminEmail(normalizedEmail)
      : claimedAdminCredential !== null && normalizedEmail === claimedAdminCredential.email;

    let passwordValid = false;
    if (envPasscode.length > 0) {
      // Configured environment passcode always takes precedence
      passwordValid = verifyEnvPasscode(password.trim(), envPasscode);
    } else if (claimedAdminCredential) {
      passwordValid = verifyClaimedPassword(
        password.trim(),
        claimedAdminCredential.saltHex,
        claimedAdminCredential.hashHex
      );
    }

    if (!emailAllowed || !passwordValid) {
      return res.status(401).json({
        error: envPasscode
          ? 'Invalid email or password. Enter the exact password saved in PORTFOLIO_ADMIN_PASSWORD (Vercel Environment Variables).'
          : 'Invalid email or password.',
      });
    }

    loginAttempts.delete(clientIp);
    const token = signSessionToken(normalizedEmail);
    return res.json({ success: true, token, email: normalizedEmail });
  });

  // Protected: Change password while signed in (when using claimed server credential)
  router.post('/admin/change-password', requireAdmin, (req, res) => {
    if (getEnvPasscode().length > 0) {
      return res.status(400).json({
        error:
          'Password is managed by PORTFOLIO_ADMIN_PASSWORD in Environment Variables. Update it there to change your password.',
      });
    }
    if (!claimedAdminCredential) {
      return res.status(409).json({ error: 'No local admin password configured yet.' });
    }

    const { currentPassword, newPassword } = req.body || {};
    if (typeof currentPassword !== 'string' || !currentPassword) {
      return res.status(400).json({ error: 'Current password is required.' });
    }
    if (typeof newPassword !== 'string' || newPassword.trim().length < 6 || newPassword.length > 128) {
      return res.status(400).json({ error: 'New password must be between 6 and 128 characters.' });
    }

    const valid = verifyClaimedPassword(
      currentPassword.trim(),
      claimedAdminCredential.saltHex,
      claimedAdminCredential.hashHex
    );
    if (!valid) {
      return res.status(401).json({ error: 'Current password is incorrect.' });
    }

    const updated = hashPassword(newPassword.trim());
    claimedAdminCredential = {
      email: claimedAdminCredential.email,
      ...updated,
    };

    const previous = verifySignedToken(extractBearerToken(req), revokedJtis);
    if (previous.jti) {
      revokedJtis.add(previous.jti);
    }

    const token = signSessionToken(claimedAdminCredential.email);
    return res.json({ success: true, token });
  });

  // Admin logout endpoint
  router.post('/admin/logout', (req, res) => {
    const verification = verifySignedToken(extractBearerToken(req), revokedJtis);
    if (verification.jti) {
      revokedJtis.add(verification.jti);
    }
    return res.json({ success: true });
  });

  // Public portfolio data fetch
  router.get('/portfolio', (_req, res) => {
    res.json({ portfolio: savedPortfolioPayload });
  });

  // Protected: Save portfolio updates (Owner only)
  router.put('/portfolio', requireAdmin, (req, res) => {
    const body = req.body;
    if (!body || typeof body !== 'object' || !body.personal || !Array.isArray(body.experience)) {
      return res.status(400).json({ error: 'Invalid portfolio payload.' });
    }
    savedPortfolioPayload = {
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
    return res.json({ success: true });
  });

  // Public contact form submission endpoint
  router.post('/contact', (req, res) => {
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

      contactMessages.unshift(newMessage);
      if (contactMessages.length > 250) {
        contactMessages.length = 250;
      }

      return res.status(201).json({ success: true, message: newMessage });
    } catch {
      return res.status(500).json({ error: 'Unable to process message right now.' });
    }
  });

  // Protected: Fetch contact messages (Owner only)
  router.get('/contact/messages', requireAdmin, (_req, res) => {
    res.json({ messages: contactMessages });
  });

  // Protected: Update message read/starred state (Owner only)
  router.patch('/contact/messages/:id', requireAdmin, (req, res) => {
    const target = contactMessages.find((m) => m.id === req.params.id);
    if (!target) {
      return res.status(404).json({ error: 'Message not found.' });
    }
    if (typeof req.body?.read === 'boolean') {
      target.read = req.body.read;
    }
    if (typeof req.body?.starred === 'boolean') {
      target.starred = req.body.starred;
    }
    return res.json({ success: true, message: target });
  });

  // Protected: Delete message (Owner only)
  router.delete('/contact/messages/:id', requireAdmin, (req, res) => {
    const idx = contactMessages.findIndex((m) => m.id === req.params.id);
    if (idx === -1) {
      return res.status(404).json({ error: 'Message not found.' });
    }
    contactMessages.splice(idx, 1);
    return res.json({ success: true });
  });

  // Public: Fetch ONLY approved reviews for profile display
  router.get('/reviews', (_req, res) => {
    const approvedReviews = reviewsStore.filter((r) => r.approved === true);
    return res.json({ reviews: approvedReviews });
  });

  // Public: Submit a new visitor review (always stored as pending approval)
  router.post('/reviews', (req, res) => {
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

      reviewsStore.unshift(newReview);
      if (reviewsStore.length > 250) {
        reviewsStore.length = 250;
      }

      return res.status(201).json({ success: true, review: newReview });
    } catch {
      return res.status(500).json({ error: 'Unable to submit review right now.' });
    }
  });

  // Protected: Fetch all reviews including pending ones (Owner only)
  router.get('/admin/reviews', requireAdmin, (_req, res) => {
    return res.json({ reviews: reviewsStore });
  });

  // Protected: Approve or hide a review (Owner only)
  router.patch('/admin/reviews/:id', requireAdmin, (req, res) => {
    const target = reviewsStore.find((r) => r.id === req.params.id);
    if (!target) {
      return res.status(404).json({ error: 'Review not found.' });
    }
    if (typeof req.body?.approved !== 'boolean') {
      return res.status(400).json({ error: 'Boolean approved status is required.' });
    }
    target.approved = req.body.approved;
    return res.json({ success: true, review: target });
  });

  // Protected: Delete a review (Owner only)
  router.delete('/admin/reviews/:id', requireAdmin, (req, res) => {
    const idx = reviewsStore.findIndex((r) => r.id === req.params.id);
    if (idx === -1) {
      return res.status(404).json({ error: 'Review not found.' });
    }
    reviewsStore.splice(idx, 1);
    return res.json({ success: true });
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
