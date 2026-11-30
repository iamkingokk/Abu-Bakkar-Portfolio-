import express, { Request, Response, NextFunction } from 'express';
import path from 'path';
import crypto from 'crypto';
import dotenv from 'dotenv';

dotenv.config();

interface StoredMessage {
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

interface StoredReview {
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

const SAFE_RASTER_DATA_URL = /^data:image\/(jpeg|jpg|png|webp);base64,[A-Za-z0-9+/=]+$/;
const MAX_AVATAR_DATA_URL_LENGTH = 240_000;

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

interface SessionRecord {
  expiresAt: number;
}

interface RateLimitRecord {
  count: number;
  resetAt: number;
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

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.set('trust proxy', 1);
  app.use(express.json({ limit: '2mb' }));

  // In-memory store for visitor contact messages
  const contactMessages: StoredMessage[] = [];

  // In-memory store for visitor reviews (new submissions always start pending until owner approves)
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

  // Server-side admin credential & session store
  let claimedAdminCredential: { saltHex: string; hashHex: string } | null = null;
  const activeSessions = new Map<string, SessionRecord>();
  const loginAttempts = new Map<string, RateLimitRecord>();
  const reviewSubmissions = new Map<string, RateLimitRecord>();

  const SESSION_TTL_MS = 12 * 60 * 60 * 1000; // 12 hours
  const MAX_LOGIN_ATTEMPTS = 12;
  const RATE_WINDOW_MS = 5 * 60 * 1000; // 5 minutes
  const MAX_REVIEW_SUBMISSIONS = 6;
  const REVIEW_RATE_WINDOW_MS = 15 * 60 * 1000; // 15 minutes

  const getEnvPasscode = (): string => (process.env.ADMIN_PASSCODE || '').trim();

  const extractBearerToken = (req: Request): string | null => {
    const auth = req.headers.authorization;
    if (!auth || !auth.startsWith('Bearer ')) return null;
    const token = auth.slice(7).trim();
    return token.length > 0 ? token : null;
  };

  const isTokenValid = (token: string | null): boolean => {
    if (!token) return false;
    const record = activeSessions.get(token);
    if (!record) return false;
    if (Date.now() > record.expiresAt) {
      activeSessions.delete(token);
      return false;
    }
    return true;
  };

  const issueSessionToken = (): string => {
    const token = crypto.randomBytes(32).toString('hex');
    activeSessions.set(token, { expiresAt: Date.now() + SESSION_TTL_MS });
    return token;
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
    const token = extractBearerToken(req);
    if (!isTokenValid(token)) {
      return res.status(401).json({ error: 'Authentication required.' });
    }
    next();
  };

  // Health check endpoint
  app.get('/api/health', (_req, res) => {
    res.json({
      status: 'ok',
      timestamp: new Date().toISOString(),
    });
  });

  // Admin auth status endpoint (does not expose secrets)
  app.get('/api/admin/status', (req, res) => {
    const hasEnvPasscode = getEnvPasscode().length > 0;
    const configured = hasEnvPasscode || claimedAdminCredential !== null;
    const authenticated = isTokenValid(extractBearerToken(req));
    res.json({
      configured,
      requiresSetup: !configured,
      authenticated,
    });
  });

  // One-time first-run password claim (locked permanently once claimed or when ADMIN_PASSCODE env var is set)
  app.post('/api/admin/setup', (req, res) => {
    if (getEnvPasscode().length > 0 || claimedAdminCredential !== null) {
      return res.status(403).json({ error: 'Personal access is already configured.' });
    }

    const { password } = req.body || {};
    if (typeof password !== 'string' || password.trim().length < 6 || password.length > 128) {
      return res.status(400).json({ error: 'Password must be between 6 and 128 characters.' });
    }

    claimedAdminCredential = hashPassword(password.trim());
    const token = issueSessionToken();
    return res.status(201).json({ success: true, token });
  });

  // Admin login endpoint
  app.post('/api/admin/login', (req, res) => {
    const clientIp = req.ip || 'unknown';
    if (!checkRateLimit(clientIp)) {
      return res.status(429).json({ error: 'Too many login attempts. Please wait a few minutes.' });
    }

    const { password } = req.body || {};
    if (typeof password !== 'string' || password.length === 0 || password.length > 128) {
      return res.status(400).json({ error: 'Password is required.' });
    }

    const envPasscode = getEnvPasscode();
    let valid = false;

    if (envPasscode.length > 0) {
      // Configured environment passcode always takes precedence
      valid = verifyEnvPasscode(password.trim(), envPasscode);
    } else if (claimedAdminCredential) {
      valid = verifyClaimedPassword(
        password.trim(),
        claimedAdminCredential.saltHex,
        claimedAdminCredential.hashHex
      );
    } else {
      return res.status(409).json({ error: 'Initial password setup is required first.' });
    }

    if (!valid) {
      return res.status(401).json({ error: 'Invalid password.' });
    }

    loginAttempts.delete(clientIp);
    const token = issueSessionToken();
    return res.json({ success: true, token });
  });

  // Admin logout endpoint
  app.post('/api/admin/logout', (req, res) => {
    const token = extractBearerToken(req);
    if (token) {
      activeSessions.delete(token);
    }
    return res.json({ success: true });
  });

  // Public contact form submission endpoint
  app.post('/api/contact', (req, res) => {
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
        subject: typeof subject === 'string' && subject.trim() ? subject.trim().slice(0, 160) : 'Portfolio Inquiry',
        message: message.trim().slice(0, 4000),
        category: typeof category === 'string' && category.trim() ? category.trim().slice(0, 60) : 'General',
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
  app.get('/api/contact/messages', requireAdmin, (_req, res) => {
    res.json({ messages: contactMessages });
  });

  // Protected: Update message read/starred state (Owner only)
  app.patch('/api/contact/messages/:id', requireAdmin, (req, res) => {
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
  app.delete('/api/contact/messages/:id', requireAdmin, (req, res) => {
    const idx = contactMessages.findIndex((m) => m.id === req.params.id);
    if (idx === -1) {
      return res.status(404).json({ error: 'Message not found.' });
    }
    contactMessages.splice(idx, 1);
    return res.json({ success: true });
  });

  // Public: Fetch ONLY approved reviews for profile display
  app.get('/api/reviews', (_req, res) => {
    const approvedReviews = reviewsStore.filter((r) => r.approved === true);
    return res.json({ reviews: approvedReviews });
  });

  // Public: Submit a new visitor review (always stored as pending approval)
  app.post('/api/reviews', (req, res) => {
    try {
      const clientIp = req.ip || 'unknown';
      if (!checkReviewRateLimit(clientIp)) {
        return res.status(429).json({ error: 'Too many review submissions. Please try again later.' });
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
        return res.status(400).json({ error: 'Please write at least 10 characters for your review.' });
      }

      const parsedRating = Number(rating);
      const safeRating =
        Number.isFinite(parsedRating) ? Math.min(5, Math.max(1, Math.round(parsedRating))) : 5;
      const safeAvatarUrl = sanitizeReviewAvatar(avatarUrl);

      const newReview: StoredReview = {
        id: 'rev-' + Date.now() + '-' + crypto.randomBytes(3).toString('hex'),
        name: name.trim().slice(0, 100),
        role: typeof role === 'string' && role.trim() ? role.trim().slice(0, 100) : 'Client / Colleague',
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
  app.get('/api/admin/reviews', requireAdmin, (_req, res) => {
    return res.json({ reviews: reviewsStore });
  });

  // Protected: Approve or hide a review (Owner only)
  app.patch('/api/admin/reviews/:id', requireAdmin, (req, res) => {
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
  app.delete('/api/admin/reviews/:id', requireAdmin, (req, res) => {
    const idx = reviewsStore.findIndex((r) => r.id === req.params.id);
    if (idx === -1) {
      return res.status(404).json({ error: 'Review not found.' });
    }
    reviewsStore.splice(idx, 1);
    return res.json({ success: true });
  });

  // Vite middleware setup
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Portfolio server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
