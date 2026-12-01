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

export interface ClaimedAdminCredential {
  email: string;
  saltHex: string;
  hashHex: string;
}

const DEFAULT_REVIEWS: StoredReview[] = [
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

const KEYS = {
  portfolio: 'portfolio:v1:data',
  reviews: 'portfolio:v1:reviews',
  messages: 'portfolio:v1:messages',
  adminCred: 'portfolio:v1:admin_cred',
  sessionKey: 'portfolio:v1:session_key',
  revokedPrefix: 'portfolio:v1:revoked_jti:',
} as const;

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

function getRedisRestConfig(): { url: string; token: string } | null {
  const candidates: Array<[string | undefined, string | undefined]> = [
    [process.env.UPSTASH_REDIS_REST_URL, process.env.UPSTASH_REDIS_REST_TOKEN],
    [process.env.KV_REST_API_URL, process.env.KV_REST_API_TOKEN],
    [process.env.REDIS_REST_API_URL, process.env.REDIS_REST_API_TOKEN],
  ];

  for (const [rawUrl, rawToken] of candidates) {
    const url = stripOuterQuotes(rawUrl || '').replace(/\/+$/, '');
    const token = stripOuterQuotes(rawToken || '');
    if (url.startsWith('https://') && token.length > 0) {
      return { url, token };
    }
  }
  return null;
}

export function isPersistentDbConfigured(): boolean {
  return getRedisRestConfig() !== null;
}

async function redisCommand<T = unknown>(command: (string | number)[]): Promise<T | null> {
  const cfg = getRedisRestConfig();
  if (!cfg) return null;

  const res = await fetch(cfg.url, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${cfg.token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(command),
  });

  if (!res.ok) {
    throw new Error(`Redis REST error: HTTP ${res.status}`);
  }

  const data = (await res.json()) as { result?: T; error?: string };
  if (data.error) {
    throw new Error(`Redis command failed: ${data.error}`);
  }
  return (data.result ?? null) as T | null;
}

async function kvGetJson<T>(key: string): Promise<{ found: boolean; value: T | null }> {
  const raw = await redisCommand<string | null>(['GET', key]);
  if (raw === null || raw === undefined) {
    return { found: false, value: null };
  }
  try {
    return { found: true, value: JSON.parse(raw) as T };
  } catch {
    return { found: false, value: null };
  }
}

async function kvSetJson(key: string, value: unknown): Promise<void> {
  await redisCommand(['SET', key, JSON.stringify(value)]);
}

// Local / fallback in-memory state when no external Redis REST DB is configured
let memPortfolio: Record<string, unknown> | null = null;
let memReviews: StoredReview[] = [...DEFAULT_REVIEWS];
let memMessages: StoredMessage[] = [];
let memAdminCred: ClaimedAdminCredential | null = null;
const memRevokedJtis = new Set<string>();
let cachedSigningKey: string | null = null;

export async function getPersistentSigningKey(fallbackKey: string): Promise<string> {
  if (!isPersistentDbConfigured()) {
    return fallbackKey;
  }
  if (cachedSigningKey) return cachedSigningKey;

  try {
    const existing = await redisCommand<string | null>(['GET', KEYS.sessionKey]);
    if (typeof existing === 'string' && existing.length >= 32) {
      cachedSigningKey = existing;
      return existing;
    }
    const generated = crypto.randomBytes(32).toString('hex');
    await redisCommand(['SET', KEYS.sessionKey, generated, 'NX']);
    const persisted = await redisCommand<string | null>(['GET', KEYS.sessionKey]);
    cachedSigningKey = typeof persisted === 'string' && persisted.length >= 32 ? persisted : generated;
    return cachedSigningKey;
  } catch {
    return fallbackKey;
  }
}

export async function isTokenRevoked(jti: string): Promise<boolean> {
  if (memRevokedJtis.has(jti)) return true;
  if (!isPersistentDbConfigured()) return false;
  try {
    const val = await redisCommand<string | null>(['GET', `${KEYS.revokedPrefix}${jti}`]);
    return val !== null;
  } catch {
    return false;
  }
}

export async function revokeTokenJti(jti: string): Promise<void> {
  memRevokedJtis.add(jti);
  if (!isPersistentDbConfigured()) return;
  try {
    // Keep revoked jti for 12 hours (matches session TTL)
    await redisCommand(['SET', `${KEYS.revokedPrefix}${jti}`, '1', 'EX', 43200]);
  } catch {
    // Non-fatal
  }
}

export async function getClaimedAdminCredential(): Promise<ClaimedAdminCredential | null> {
  if (!isPersistentDbConfigured()) {
    return memAdminCred;
  }
  const { found, value } = await kvGetJson<ClaimedAdminCredential>(KEYS.adminCred);
  return found ? value : null;
}

export async function setClaimedAdminCredential(cred: ClaimedAdminCredential): Promise<void> {
  memAdminCred = cred;
  if (!isPersistentDbConfigured()) return;
  await kvSetJson(KEYS.adminCred, cred);
}

export async function getStoredPortfolio(): Promise<Record<string, unknown> | null> {
  if (!isPersistentDbConfigured()) {
    return memPortfolio;
  }
  const { found, value } = await kvGetJson<Record<string, unknown>>(KEYS.portfolio);
  return found ? value : null;
}

export async function saveStoredPortfolio(payload: Record<string, unknown>): Promise<void> {
  memPortfolio = payload;
  if (!isPersistentDbConfigured()) return;
  await kvSetJson(KEYS.portfolio, payload);
}

export async function getStoredReviews(): Promise<StoredReview[]> {
  if (!isPersistentDbConfigured()) {
    return memReviews;
  }
  const { found, value } = await kvGetJson<StoredReview[]>(KEYS.reviews);
  if (found && Array.isArray(value)) {
    return value;
  }
  // Initialize once in Redis so subsequent deletions/unpublishing never revert to seeds
  await kvSetJson(KEYS.reviews, DEFAULT_REVIEWS);
  return [...DEFAULT_REVIEWS];
}

export async function saveStoredReviews(reviews: StoredReview[]): Promise<void> {
  memReviews = reviews;
  if (!isPersistentDbConfigured()) return;
  await kvSetJson(KEYS.reviews, reviews);
}

export async function getStoredMessages(): Promise<StoredMessage[]> {
  if (!isPersistentDbConfigured()) {
    return memMessages;
  }
  const { found, value } = await kvGetJson<StoredMessage[]>(KEYS.messages);
  return found && Array.isArray(value) ? value : [];
}

export async function saveStoredMessages(messages: StoredMessage[]): Promise<void> {
  memMessages = messages;
  if (!isPersistentDbConfigured()) return;
  await kvSetJson(KEYS.messages, messages);
}
