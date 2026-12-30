import 'dotenv/config';
import express from 'express';
import type { Request, Response, NextFunction } from 'express';
import path from 'path';
import fs from 'fs';
import crypto from 'crypto';
import dns from 'dns/promises';
import net from 'net';
import { GoogleGenAI } from '@google/genai';

const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';

// Ephemeral HMAC key if SESSION_SECRET is not provided in environment
const SESSION_SECRET =
  process.env.SESSION_SECRET && process.env.SESSION_SECRET.length >= 16
    ? process.env.SESSION_SECRET
    : crypto.randomBytes(32).toString('hex');

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
});

const MODEL_NAME = 'gemini-helium';

// ── Confined Local Server Store (for scrypt-hashed accounts & admin audit logs) ──
const DATA_DIR = path.resolve(process.cwd(), 'data');
const DB_FILE = path.resolve(DATA_DIR, 'truthtrack-server-store.json');

interface ServerUser {
  id: string;
  name: string;
  email: string;
  role: 'user' | 'admin';
  passwordHash: string;
  passwordSalt: string;
  bio: string;
  organization: string;
  createdAt: string;
  resetCodeHash?: string;
  resetExpiresAt?: number;
}

interface AdminAuditEntry {
  id: string;
  actorEmail: string;
  action: string;
  targetId?: string;
  notes?: string;
  createdAt: string;
}

interface ServerStore {
  users: ServerUser[];
  adminHash?: string;
  adminSalt?: string;
  adminEmail?: string;
  auditLog: AdminAuditEntry[];
  adminAnnouncements: Array<{
    id: string;
    title: string;
    message: string;
    createdAt: string;
    author: string;
  }>;
}

function ensureStore(): ServerStore {
  if (!DB_FILE.startsWith(DATA_DIR + path.sep)) {
    throw new Error('Invalid store path configuration.');
  }
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(DB_FILE)) {
    const empty: ServerStore = {
      users: [],
      auditLog: [],
      adminAnnouncements: [],
    };
    fs.writeFileSync(DB_FILE, JSON.stringify(empty, null, 2), 'utf8');
    return empty;
  }
  try {
    const raw = fs.readFileSync(DB_FILE, 'utf8');
    const parsed = JSON.parse(raw) as Partial<ServerStore>;
    return {
      users: Array.isArray(parsed.users) ? parsed.users : [],
      adminHash: typeof parsed.adminHash === 'string' ? parsed.adminHash : undefined,
      adminSalt: typeof parsed.adminSalt === 'string' ? parsed.adminSalt : undefined,
      adminEmail: typeof parsed.adminEmail === 'string' ? parsed.adminEmail : undefined,
      auditLog: Array.isArray(parsed.auditLog) ? parsed.auditLog : [],
      adminAnnouncements: Array.isArray(parsed.adminAnnouncements)
        ? parsed.adminAnnouncements
        : [],
    };
  } catch {
    return { users: [], auditLog: [], adminAnnouncements: [] };
  }
}

function saveStore(store: ServerStore): void {
  if (!DB_FILE.startsWith(DATA_DIR + path.sep)) {
    throw new Error('Invalid store path configuration.');
  }
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  fs.writeFileSync(DB_FILE, JSON.stringify(store, null, 2), 'utf8');
}

function hashSecret(password: string, existingSalt?: string): { hash: string; salt: string } {
  const salt = existingSalt || crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return { hash, salt };
}

function verifySecret(password: string, expectedHash: string, salt: string): boolean {
  const { hash } = hashSecret(password, salt);
  const a = Buffer.from(hash, 'hex');
  const b = Buffer.from(expectedHash, 'hex');
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

interface TokenPayload {
  sub: string;
  email: string;
  name: string;
  role: 'user' | 'admin';
  exp: number;
}

function signToken(payload: Omit<TokenPayload, 'exp'>): string {
  const full: TokenPayload = {
    ...payload,
    exp: Date.now() + 1000 * 60 * 60 * 12, // 12 hours
  };
  const body = Buffer.from(JSON.stringify(full)).toString('base64url');
  const sig = crypto.createHmac('sha256', SESSION_SECRET).update(body).digest('base64url');
  return `${body}.${sig}`;
}

function verifyToken(token: string | undefined): TokenPayload | null {
  if (!token || typeof token !== 'string') return null;
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [body, sig] = parts;
  const expected = crypto.createHmac('sha256', SESSION_SECRET).update(body).digest('base64url');
  const a = Buffer.from(sig);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  try {
    const parsed = JSON.parse(Buffer.from(body, 'base64url').toString('utf8')) as TokenPayload;
    if (!parsed || typeof parsed.exp !== 'number' || Date.now() > parsed.exp) return null;
    return parsed;
  } catch {
    return null;
  }
}

function extractBearer(req: Request): TokenPayload | null {
  const auth = req.headers.authorization;
  if (!auth || !auth.startsWith('Bearer ')) return null;
  return verifyToken(auth.slice(7).trim());
}

function requireAuth(req: Request, res: Response, next: NextFunction): void {
  const user = extractBearer(req);
  if (!user) {
    res.status(401).json({ error: 'Authentication required. Please sign in.' });
    return;
  }
  (req as Request & { authUser?: TokenPayload }).authUser = user;
  next();
}

function requireAdmin(req: Request, res: Response, next: NextFunction): void {
  const user = extractBearer(req);
  if (!user || user.role !== 'admin') {
    res.status(403).json({ error: 'Administrator privileges are required for this action.' });
    return;
  }
  (req as Request & { authUser?: TokenPayload }).authUser = user;
  next();
}

// ── Rate Limiting Middleware ──
const rateBuckets = new Map<string, { count: number; resetAt: number }>();

function makeRateLimiter(maxPerMinute: number, keyPrefix: string) {
  return (req: Request, res: Response, next: NextFunction): void => {
    const ip = req.ip || req.socket.remoteAddress || 'unknown';
    const key = `${keyPrefix}:${ip}`;
    const now = Date.now();
    const bucket = rateBuckets.get(key);
    if (!bucket || now > bucket.resetAt) {
      rateBuckets.set(key, { count: 1, resetAt: now + 60_000 });
      next();
      return;
    }
    bucket.count += 1;
    if (bucket.count > maxPerMinute) {
      res.status(429).json({
        error: 'Rate limit exceeded. Please wait a moment before submitting another request.',
      });
      return;
    }
    next();
  };
}

// Clean up expired buckets periodically
setInterval(() => {
  const now = Date.now();
  for (const [key, val] of rateBuckets.entries()) {
    if (now > val.resetAt) rateBuckets.delete(key);
  }
}, 5 * 60_000).unref();

// ── Input Sanitization Helpers ──
function sanitizeText(value: unknown, maxLength: number): string {
  if (typeof value !== 'string') return '';
  return value.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '').trim().slice(0, maxLength);
}

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) && email.length <= 200;
}

// ── SSRF Protection for URL Fetching ──
function isPrivateIp(ip: string): boolean {
  if (!net.isIP(ip)) return true;
  if (net.isIPv4(ip)) {
    const parts = ip.split('.').map(Number);
    if (parts[0] === 127 || parts[0] === 10 || parts[0] === 0) return true;
    if (parts[0] === 169 && parts[1] === 254) return true;
    if (parts[0] === 172 && parts[1] >= 16 && parts[1] <= 31) return true;
    if (parts[0] === 192 && parts[1] === 168) return true;
    if (parts[0] >= 224) return true;
    return false;
  }
  const lower = ip.toLowerCase();
  if (
    lower === '::1' ||
    lower === '::' ||
    lower.startsWith('fe80:') ||
    lower.startsWith('fc') ||
    lower.startsWith('fd') ||
    lower.startsWith('::ffff:127.') ||
    lower.startsWith('::ffff:10.') ||
    lower.startsWith('::ffff:169.254.') ||
    lower.startsWith('::ffff:192.168.')
  ) {
    return true;
  }
  return false;
}

async function assertSafePublicUrl(rawUrl: string): Promise<URL> {
  let parsed: URL;
  try {
    parsed = new URL(rawUrl);
  } catch {
    throw new Error('Please enter a valid web URL starting with https:// or http://.');
  }
  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    throw new Error('Only http:// and https:// web URLs are supported.');
  }
  const hostname = parsed.hostname.toLowerCase();
  if (
    hostname === 'localhost' ||
    hostname.endsWith('.localhost') ||
    hostname.endsWith('.local') ||
    hostname === 'metadata.google.internal'
  ) {
    throw new Error('Private or local network addresses cannot be fetched.');
  }
  if (net.isIP(hostname) && isPrivateIp(hostname)) {
    throw new Error('Private or loopback IP addresses cannot be fetched.');
  }
  const records = await dns.lookup(hostname, { all: true });
  if (!records.length) {
    throw new Error('Could not resolve the domain name for this URL.');
  }
  for (const record of records) {
    if (isPrivateIp(record.address)) {
      throw new Error('URL resolves to a restricted private network address.');
    }
  }
  return parsed;
}

function extractReadableTextFromHtml(html: string): { title: string; text: string } {
  const titleMatch = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  const title = titleMatch
    ? titleMatch[1].replace(/\s+/g, ' ').replace(/&amp;/g, '&').replace(/&#39;/g, "'").replace(/&quot;/g, '"').trim().slice(0, 240)
    : '';
  const stripped = html
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<noscript[\s\S]*?<\/noscript>/gi, ' ')
    .replace(/<svg[\s\S]*?<\/svg>/gi, ' ')
    .replace(/<nav[\s\S]*?<\/nav>/gi, ' ')
    .replace(/<footer[\s\S]*?<\/footer>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 12000);
  return { title, text: stripped };
}

function extractUrlCitations(interaction: { steps?: Array<Record<string, unknown>> }): Array<{ title: string; url: string; publisher?: string }> {
  const seen = new Set<string>();
  const citations: Array<{ title: string; url: string; publisher?: string }> = [];
  for (const step of interaction.steps ?? []) {
    if (step.type === 'model_output' && Array.isArray(step.content)) {
      for (const block of step.content as Array<Record<string, unknown>>) {
        if (block.type === 'text' && Array.isArray(block.annotations)) {
          for (const ann of block.annotations as Array<Record<string, unknown>>) {
            if (ann.type === 'url_citation' && typeof ann.url === 'string' && /^https?:\/\//i.test(ann.url)) {
              if (!seen.has(ann.url)) {
                seen.add(ann.url);
                let publisher = '';
                try {
                  publisher = new URL(ann.url).hostname.replace(/^www\./, '');
                } catch {
                  publisher = '';
                }
                citations.push({
                  title: typeof ann.title === 'string' && ann.title.trim() ? ann.title.trim() : publisher || ann.url,
                  url: ann.url,
                  publisher,
                });
              }
            }
          }
        }
      }
    }
  }
  return citations;
}

function formatGeminiError(err: unknown): { status: number; message: string } {
  const raw = err instanceof Error ? err.message : String(err);
  if (/API_KEY_INVALID|PERMISSION_DENIED|401|403/i.test(raw)) {
    return {
      status: 503,
      message:
        'The Gemini API key is missing or invalid. Please check your GEMINI_API_KEY configuration in Settings > Secrets.',
    };
  }
  if (/RESOURCE_EXHAUSTED|429/i.test(raw)) {
    return {
      status: 429,
      message: 'The AI service quota has been temporarily reached. Please wait a moment and try again.',
    };
  }
  return {
    status: 502,
    message: `AI analysis could not be completed: ${raw.slice(0, 220)}`,
  };
}

function ensureApiKey(res: Response): boolean {
  if (!process.env.GEMINI_API_KEY) {
    res.status(503).json({
      error:
        'GEMINI_API_KEY is not configured on the server. Add it in Settings > Secrets to run live AI verification.',
    });
    return false;
  }
  return true;
}

// ── JSON Schema for News Analysis ──
const ANALYSIS_SCHEMA = {
  type: 'object',
  properties: {
    summary: { type: 'string', description: 'Neutral 2-3 sentence summary of the supplied text.' },
    verdict: {
      type: 'string',
      enum: [
        'Supported by available evidence',
        'Contradicted by available evidence',
        'Mixed or partially supported',
        'Insufficient evidence',
        'Needs human verification',
      ],
    },
    certaintyNote: {
      type: 'string',
      description: 'Brief explanation of why this assessment carries uncertainty and is not a probability of truth.',
    },
    signals: {
      type: 'array',
      description: 'Exactly 10 signal assessments covering all 10 analytical dimensions.',
      items: {
        type: 'object',
        properties: {
          dimension: { type: 'string' },
          level: {
            type: 'string',
            enum: ['Low Concern', 'Moderate Concern', 'High Concern', 'Not Assessable'],
          },
          observation: { type: 'string' },
        },
        required: ['dimension', 'level', 'observation'],
      },
    },
    claims: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          claim: { type: 'string' },
          assessment: {
            type: 'string',
            enum: [
              'Supported by available evidence',
              'Contradicted by available evidence',
              'Mixed or partially supported',
              'Insufficient evidence',
              'Needs human verification',
            ],
          },
          supportingEvidence: { type: 'string' },
          contradictingEvidence: { type: 'string' },
          missingContext: { type: 'string' },
        },
        required: ['claim', 'assessment', 'supportingEvidence', 'contradictingEvidence', 'missingContext'],
      },
    },
    suspiciousStatements: { type: 'array', items: { type: 'string' } },
    missingInformation: { type: 'array', items: { type: 'string' } },
    sourceReliabilityAssessment: { type: 'string' },
    suggestedVerificationSteps: { type: 'array', items: { type: 'string' } },
    reasoningExplanation: {
      type: 'string',
      description: 'Step-by-step transparent explanation of how the AI arrived at this assessment.',
    },
    finalAssessmentWithUncertainty: { type: 'string' },
  },
  required: [
    'summary',
    'verdict',
    'certaintyNote',
    'signals',
    'claims',
    'suspiciousStatements',
    'missingInformation',
    'sourceReliabilityAssessment',
    'suggestedVerificationSteps',
    'reasoningExplanation',
    'finalAssessmentWithUncertainty',
  ],
};

const DETECTOR_SYSTEM_INSTRUCTION = `You are TruthTrack AI, an impartial, evidence-first news verification analyst.

CRITICAL INTEGRITY RULES:
1. NEVER declare a story "fake" solely because its wording is sensational, urgent, or poorly written.
2. NEVER invent sources, URLs, quotations, studies, or external facts not present in the supplied input.
3. Explicitly note that your analysis is based ONLY on the supplied text unless external tool results are explicitly provided.
4. Do NOT output fake numeric truth probabilities. Express uncertainty clearly in plain language.
5. Evaluate all 10 dimensions in the "signals" array:
   - Sensational or misleading language
   - Emotional manipulation
   - Missing context
   - Unsupported factual claims
   - Contradictory information
   - Suspicious source characteristics
   - Missing publication dates
   - Potentially misleading headlines
   - Unverifiable statistics
   - Claims that require additional evidence
6. When there is no external corroboration available in the supplied text, prefer "Insufficient evidence" or "Needs human verification" rather than guessing.
7. Be concise, objective, educational, and fair.`;

const app = express();
app.disable('x-powered-by');
app.use(express.json({ limit: '8mb' }));
app.use('/api', makeRateLimiter(60, 'general'));

// ── Health Check ──
app.get('/api/health', (_req: Request, res: Response) => {
  res.json({
    ok: true,
    geminiConfigured: Boolean(process.env.GEMINI_API_KEY),
    timestamp: new Date().toISOString(),
  });
});

// ── 1. AI News Detector ──
app.post('/api/analyze', makeRateLimiter(20, 'ai'), async (req: Request, res: Response) => {
  if (!ensureApiKey(res)) return;
  try {
    const headline = sanitizeText(req.body?.headline, 400);
    const content = sanitizeText(req.body?.content, 16000);
    const sourceName = sanitizeText(req.body?.sourceName, 200);
    const inputType = sanitizeText(req.body?.inputType, 40) || 'article';
    const language = req.body?.language === 'ur' ? 'Urdu' : 'English';

    if (!headline && content.length < 15) {
      res.status(400).json({ error: 'Please enter a headline or at least 15 characters of text to analyze.' });
      return;
    }

    const prompt = [
      `Submission type: ${inputType}`,
      headline ? `Headline: ${headline}` : 'Headline: Not provided',
      sourceName ? `Claimed source / publisher: ${sourceName}` : 'Claimed source / publisher: Not provided',
      `Respond in: ${language}. Keep JSON enum values in exact English as specified in the schema.`,
      '',
      'Submitted content:',
      content || '(Only the headline was submitted.)',
    ].join('\n');

    const interaction = await ai.interactions.create({
      model: MODEL_NAME,
      input: prompt,
      system_instruction: DETECTOR_SYSTEM_INSTRUCTION,
      store: false,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: ANALYSIS_SCHEMA,
      },
    });

    const rawJson = interaction.output_text?.trim();
    if (!rawJson) {
      res.status(502).json({ error: 'The AI returned an empty response. Please try again.' });
      return;
    }
    const parsed = JSON.parse(rawJson);
    res.json({
      analysis: parsed,
      evidenceBasis: 'Supplied text only',
      citations: [],
    });
  } catch (err) {
    const { status, message } = formatGeminiError(err);
    res.status(status).json({ error: message });
  }
});

// ── 2. URL Analyzer (with SSRF protection) ──
app.post('/api/analyze-url', makeRateLimiter(15, 'ai-url'), async (req: Request, res: Response) => {
  if (!ensureApiKey(res)) return;
  try {
    const rawUrl = sanitizeText(req.body?.url, 1000);
    const language = req.body?.language === 'ur' ? 'Urdu' : 'English';
    if (!rawUrl) {
      res.status(400).json({ error: 'Please enter an article URL to analyze.' });
      return;
    }

    const safeUrl = await assertSafePublicUrl(rawUrl);

    let extractedTitle = '';
    let extractedBody = '';
    let fetchError = '';

    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 8000);
      const response = await fetch(safeUrl.toString(), {
        signal: controller.signal,
        redirect: 'manual',
        headers: {
          'User-Agent': 'TruthTrackAI-VerificationBot/1.0 (Educational Science Project)',
          Accept: 'text/html,text/plain;q=0.9',
        },
      });
      clearTimeout(timeout);

      if (response.status >= 300 && response.status < 400) {
        fetchError = 'The target URL redirected to another address, which was not followed automatically for safety.';
      } else if (!response.ok) {
        fetchError = `The publisher returned HTTP ${response.status}. Some sites block automated reading.`;
      } else {
        const contentType = response.headers.get('content-type') || '';
        if (!contentType.includes('text/html') && !contentType.includes('text/plain')) {
          fetchError = 'This URL did not return readable HTML or plain text article content.';
        } else {
          const reader = response.body?.getReader();
          let html = '';
          let bytes = 0;
          const MAX_BYTES = 1_000_000;
          if (reader) {
            const decoder = new TextDecoder('utf-8');
            while (bytes < MAX_BYTES) {
              const { done, value } = await reader.read();
              if (done) break;
              bytes += value.byteLength;
              html += decoder.decode(value, { stream: true });
            }
          } else {
            html = (await response.text()).slice(0, MAX_BYTES);
          }
          const extracted = extractReadableTextFromHtml(html);
          extractedTitle = extracted.title;
          extractedBody = extracted.text;
        }
      }
    } catch (e) {
      fetchError =
        e instanceof Error && e.name === 'AbortError'
          ? 'Fetching the article timed out after 8 seconds.'
          : 'Could not retrieve the article directly from the publisher website.';
    }

    if (!extractedBody || extractedBody.length < 60) {
      res.status(422).json({
        error:
          fetchError ||
          'Not enough readable article text could be extracted from this URL. Try pasting the article text directly into the AI News Detector.',
        url: safeUrl.toString(),
        hostname: safeUrl.hostname,
      });
      return;
    }

    const prompt = [
      `Submission type: url`,
      `URL: ${safeUrl.toString()}`,
      `Domain: ${safeUrl.hostname}`,
      `Page title: ${extractedTitle || 'Not detected'}`,
      `Respond in: ${language}. Keep JSON enum values in exact English as specified in the schema.`,
      '',
      'Extracted webpage text (note: automated extraction may omit sidebars, captions, or dates):',
      extractedBody,
    ].join('\n');

    const interaction = await ai.interactions.create({
      model: MODEL_NAME,
      input: prompt,
      system_instruction: DETECTOR_SYSTEM_INSTRUCTION,
      store: false,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: ANALYSIS_SCHEMA,
      },
    });

    const rawJson = interaction.output_text?.trim();
    if (!rawJson) {
      res.status(502).json({ error: 'The AI returned an empty analysis for this URL.' });
      return;
    }
    res.json({
      url: safeUrl.toString(),
      hostname: safeUrl.hostname,
      extractedTitle: extractedTitle || safeUrl.hostname,
      extractedExcerpt: extractedBody.slice(0, 600),
      evidenceBasis: 'Supplied text & URL content',
      analysis: JSON.parse(rawJson),
    });
  } catch (err) {
    if (err instanceof Error && /URL|network|private|domain|http/i.test(err.message)) {
      res.status(400).json({ error: err.message });
      return;
    }
    const { status, message } = formatGeminiError(err);
    res.status(status).json({ error: message });
  }
});

// ── 3. Real-Time News Verification (Google Search Grounding) ──
app.post('/api/verify', makeRateLimiter(15, 'ai-verify'), async (req: Request, res: Response) => {
  if (!ensureApiKey(res)) return;
  try {
    const query = sanitizeText(req.body?.query, 600);
    const language = req.body?.language === 'ur' ? 'Urdu' : 'English';
    if (query.length < 5) {
      res.status(400).json({ error: 'Please enter a claim, headline, or topic (at least 5 characters) to verify.' });
      return;
    }

    const interaction = await ai.interactions.create({
      model: MODEL_NAME,
      input: [
        `Research and cross-check this news claim or event using live web search:`,
        `"${query}"`,
        '',
        `Respond in ${language} with clear plain-text headings:`,
        '1. Summary of Coverage (what multiple sources actually report)',
        '2. Consensus & Conflicting Information (where sources agree or disagree)',
        '3. Original Publisher & Timeline Notes (identify earliest/primary reporting only if actually found in search results)',
        '4. Verification Gaps & Advice',
        '',
        'STRICT RULE: Never fabricate URLs, publication dates, quotes, or publisher names. Only discuss sources returned by the search tool.',
      ].join('\n'),
      tools: [{ type: 'google_search' }],
      store: false,
    });

    const text = interaction.output_text?.trim() || '';
    const citations = extractUrlCitations(interaction as unknown as { steps?: Array<Record<string, unknown>> });

    if (!text) {
      res.status(502).json({ error: 'Live search verification returned an empty result. Please try again.' });
      return;
    }

    res.json({
      query,
      summary: text,
      sources: citations,
      liveSearchUsed: citations.length > 0,
      disclaimer:
        citations.length > 0
          ? 'Sources below come directly from live web search citations. Always open and inspect primary sources directly before drawing conclusions.'
          : 'No external web citation links were returned for this query. Treat this summary cautiously and verify independently using trusted primary sources.',
      checkedAt: new Date().toISOString(),
    });
  } catch (err) {
    const { status, message } = formatGeminiError(err);
    res.status(status).json({ error: message });
  }
});

// ── 4. Multimodal Image Analyzer ──
const IMAGE_SCHEMA = {
  type: 'object',
  properties: {
    visibleDescription: { type: 'string' },
    extractedTextOcr: { type: 'string' },
    contextualInconsistencies: { type: 'array', items: { type: 'string' } },
    comparisonWithClaim: { type: 'string' },
    verificationLimitations: { type: 'array', items: { type: 'string' } },
    recommendedChecks: { type: 'array', items: { type: 'string' } },
  },
  required: [
    'visibleDescription',
    'extractedTextOcr',
    'contextualInconsistencies',
    'comparisonWithClaim',
    'verificationLimitations',
    'recommendedChecks',
  ],
};

app.post('/api/analyze-image', makeRateLimiter(12, 'ai-img'), async (req: Request, res: Response) => {
  if (!ensureApiKey(res)) return;
  try {
    const base64Data = typeof req.body?.imageBase64 === 'string' ? req.body.imageBase64 : '';
    const mimeType = sanitizeText(req.body?.mimeType, 60);
    const claimedContext = sanitizeText(req.body?.claimedContext, 1500);
    const language = req.body?.language === 'ur' ? 'Urdu' : 'English';

    const allowedMimes = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
    if (!allowedMimes.includes(mimeType)) {
      res.status(400).json({ error: 'Please upload a valid JPEG, PNG, WebP, or GIF image.' });
      return;
    }
    if (!base64Data || base64Data.length > 6_500_000) {
      res.status(400).json({ error: 'Image is missing or exceeds the 4.5 MB upload limit.' });
      return;
    }

    const interaction = await ai.interactions.create({
      model: MODEL_NAME,
      input: [
        {
          type: 'image',
          mime_type: mimeType,
          data: base64Data,
        },
        {
          type: 'text',
          text: [
            `Analyze this uploaded image carefully for news verification purposes. Respond in ${language}.`,
            claimedContext
              ? `User-provided news claim / context to compare against: "${claimedContext}"`
              : 'No accompanying news claim was provided; assess visible context neutrally.',
            '',
            'STRICT RULES:',
            '1. Describe ONLY what is visibly present in the image.',
            '2. Transcribe any legible text (OCR); if none is visible, state "No legible text detected."',
            '3. Highlight any contextual mismatches or details worth checking (weather, signage, dates, uniforms, architecture, lighting).',
            '4. NEVER claim with certainty that the image is AI-generated, photoshopped, real, or fake, because visual inspection alone is not a validated forensic authenticity detector.',
            '5. Include honest limitations and practical next steps (reverse image search, EXIF metadata check, geolocation).',
          ].join('\n'),
        },
      ],
      store: false,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: IMAGE_SCHEMA,
      },
    });

    const rawJson = interaction.output_text?.trim();
    if (!rawJson) {
      res.status(502).json({ error: 'The AI returned an empty response for this image.' });
      return;
    }
    res.json({ result: JSON.parse(rawJson) });
  } catch (err) {
    const { status, message } = formatGeminiError(err);
    res.status(status).json({ error: message });
  }
});

// ── 5. TruthBot AI Assistant (Multi-turn Stateless Replay) ──
app.post('/api/chat', makeRateLimiter(25, 'ai-chat'), async (req: Request, res: Response) => {
  if (!ensureApiKey(res)) return;
  try {
    const rawMessages = Array.isArray(req.body?.messages) ? req.body.messages : [];
    const language = req.body?.language === 'ur' ? 'Urdu' : 'English';

    const sanitizedHistory = rawMessages
      .slice(-12)
      .filter((m: unknown) => m && typeof m === 'object')
      .map((m: { role?: string; text?: string }) => ({
        role: m.role === 'assistant' ? 'assistant' : 'user',
        text: sanitizeText(m.text, 2500),
      }))
      .filter((m: { text: string }) => m.text.length > 0);

    if (!sanitizedHistory.length || sanitizedHistory[sanitizedHistory.length - 1].role !== 'user') {
      res.status(400).json({ error: 'Please send a valid message to TruthBot.' });
      return;
    }

    const inputSteps = sanitizedHistory.map((m: { role: string; text: string }) =>
      m.role === 'user'
        ? { type: 'user_input' as const, content: [{ type: 'text' as const, text: m.text }] }
        : { type: 'model_output' as const, content: [{ type: 'text' as const, text: m.text }] }
    );

    const interaction = await ai.interactions.create({
      model: MODEL_NAME,
      input: inputSteps,
      system_instruction: `You are TruthBot, the educational media-literacy and fact-checking assistant inside TruthTrack AI. Respond clearly and helpfully in ${language}.

Guidelines:
- Teach users how to verify claims, recognize emotional manipulation, check primary sources, interpret statistics, and spot misleading headlines.
- Clearly distinguish between evidence-based findings and AI suggestions.
- Never fabricate news articles, URLs, studies, or quotes.
- Remind users to verify high-stakes claims with multiple authoritative primary sources.
- Keep responses well-structured, concise, and approachable for students and general readers.`,
      store: false,
    });

    const reply = interaction.output_text?.trim();
    if (!reply) {
      res.status(502).json({ error: 'TruthBot returned an empty reply. Please try again.' });
      return;
    }

    res.json({ reply });
  } catch (err) {
    const { status, message } = formatGeminiError(err);
    res.status(status).json({ error: message });
  }
});

// ── 6. User Accounts & Server-Side Auth (scrypt + Bearer Token) ──
app.post('/api/auth/register', makeRateLimiter(10, 'auth'), (req: Request, res: Response) => {
  const name = sanitizeText(req.body?.name, 100);
  const email = sanitizeText(req.body?.email, 200).toLowerCase();
  const password = typeof req.body?.password === 'string' ? req.body.password : '';

  if (name.length < 2) {
    res.status(400).json({ error: 'Please enter your full name (at least 2 characters).' });
    return;
  }
  if (!isValidEmail(email)) {
    res.status(400).json({ error: 'Please enter a valid email address.' });
    return;
  }
  if (password.length < 8 || password.length > 128) {
    res.status(400).json({ error: 'Password must be between 8 and 128 characters.' });
    return;
  }

  const store = ensureStore();
  if (store.users.some((u) => u.email === email)) {
    res.status(409).json({ error: 'An account with this email already exists.' });
    return;
  }

  const { hash, salt } = hashSecret(password);
  const newUser: ServerUser = {
    id: `usr_${crypto.randomBytes(8).toString('hex')}`,
    name,
    email,
    role: 'user',
    passwordHash: hash,
    passwordSalt: salt,
    bio: '',
    organization: '',
    createdAt: new Date().toISOString(),
  };
  store.users.push(newUser);
  saveStore(store);

  const token = signToken({
    sub: newUser.id,
    email: newUser.email,
    name: newUser.name,
    role: newUser.role,
  });

  res.status(201).json({
    token,
    user: {
      id: newUser.id,
      name: newUser.name,
      email: newUser.email,
      role: newUser.role,
      bio: newUser.bio,
      organization: newUser.organization,
      createdAt: newUser.createdAt,
    },
  });
});

app.post('/api/auth/login', makeRateLimiter(15, 'auth'), (req: Request, res: Response) => {
  const email = sanitizeText(req.body?.email, 200).toLowerCase();
  const password = typeof req.body?.password === 'string' ? req.body.password : '';
  const store = ensureStore();
  const user = store.users.find((u) => u.email === email);

  if (!user || !verifySecret(password, user.passwordHash, user.passwordSalt)) {
    res.status(401).json({ error: 'Invalid email or password.' });
    return;
  }

  const token = signToken({
    sub: user.id,
    email: user.email,
    name: user.name,
    role: user.role,
  });

  res.json({
    token,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      bio: user.bio,
      organization: user.organization,
      createdAt: user.createdAt,
    },
  });
});

app.get('/api/auth/me', requireAuth, (req: Request, res: Response) => {
  const payload = (req as Request & { authUser?: TokenPayload }).authUser!;
  if (payload.role === 'admin' && payload.sub === 'admin_master') {
    res.json({
      user: {
        id: 'admin_master',
        name: 'Administrator',
        email: payload.email,
        role: 'admin',
        bio: 'TruthTrack AI Reviewer & Moderator',
        organization: 'TruthTrack AI',
        createdAt: new Date().toISOString(),
      },
    });
    return;
  }
  const store = ensureStore();
  const user = store.users.find((u) => u.id === payload.sub);
  if (!user) {
    res.status(404).json({ error: 'Account not found.' });
    return;
  }
  res.json({
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      bio: user.bio,
      organization: user.organization,
      createdAt: user.createdAt,
    },
  });
});

app.patch('/api/auth/profile', requireAuth, (req: Request, res: Response) => {
  const payload = (req as Request & { authUser?: TokenPayload }).authUser!;
  const name = sanitizeText(req.body?.name, 100);
  const bio = sanitizeText(req.body?.bio, 400);
  const organization = sanitizeText(req.body?.organization, 120);
  const store = ensureStore();
  const user = store.users.find((u) => u.id === payload.sub);
  if (!user) {
    res.status(404).json({ error: 'Account not found.' });
    return;
  }
  if (name.length >= 2) user.name = name;
  user.bio = bio;
  user.organization = organization;
  saveStore(store);

  res.json({
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      bio: user.bio,
      organization: user.organization,
      createdAt: user.createdAt,
    },
  });
});

app.post('/api/auth/forgot-password', makeRateLimiter(5, 'auth-reset'), (req: Request, res: Response) => {
  const email = sanitizeText(req.body?.email, 200).toLowerCase();
  if (!isValidEmail(email)) {
    res.status(400).json({ error: 'Please enter a valid email address.' });
    return;
  }
  const store = ensureStore();
  const user = store.users.find((u) => u.email === email);
  if (!user) {
    // Generic message avoids user enumeration
    res.json({
      message: 'If an account matches that email, a one-time reset code has been prepared.',
      localNotice:
        'Note: Email delivery is not connected in this local exhibition environment. Use your account credentials or register a new account if needed.',
    });
    return;
  }
  const code = crypto.randomBytes(4).toString('hex').toUpperCase();
  user.resetCodeHash = hashSecret(code, user.passwordSalt).hash;
  user.resetExpiresAt = Date.now() + 15 * 60_000;
  saveStore(store);
  res.json({
    message: 'Reset code generated locally (valid for 15 minutes).',
    localNotice:
      'Because no external email server is configured, this exhibition preview displays the one-time reset code right here.',
    demoResetCode: code,
  });
});

app.post('/api/auth/reset-password', makeRateLimiter(8, 'auth-reset'), (req: Request, res: Response) => {
  const email = sanitizeText(req.body?.email, 200).toLowerCase();
  const code = sanitizeText(req.body?.code, 20).toUpperCase();
  const newPassword = typeof req.body?.newPassword === 'string' ? req.body.newPassword : '';

  if (newPassword.length < 8 || newPassword.length > 128) {
    res.status(400).json({ error: 'New password must be between 8 and 128 characters.' });
    return;
  }
  const store = ensureStore();
  const user = store.users.find((u) => u.email === email);
  if (!user || !user.resetCodeHash || !user.resetExpiresAt || Date.now() > user.resetExpiresAt) {
    res.status(400).json({ error: 'Reset code is invalid or expired.' });
    return;
  }
  if (!verifySecret(code, user.resetCodeHash, user.passwordSalt)) {
    res.status(400).json({ error: 'Reset code does not match.' });
    return;
  }
  const { hash, salt } = hashSecret(newPassword);
  user.passwordHash = hash;
  user.passwordSalt = salt;
  user.resetCodeHash = undefined;
  user.resetExpiresAt = undefined;
  saveStore(store);
  res.json({ message: 'Password updated successfully. You may now sign in.' });
});

// ── 7. Admin Setup & Role-Based Controls ──
app.get('/api/admin/status', (_req: Request, res: Response) => {
  const envConfigured = Boolean(process.env.TRUTHTRACK_ADMIN_PASSCODE?.trim());
  const store = ensureStore();
  const claimed = Boolean(store.adminHash && store.adminSalt);
  res.json({
    envPasscodeConfigured: envConfigured,
    claimed,
    needsFirstRunSetup: !envConfigured && !claimed,
  });
});

// One-time atomic first-run claim when TRUTHTRACK_ADMIN_PASSCODE is unset
app.post('/api/admin/claim', makeRateLimiter(5, 'admin-claim'), (req: Request, res: Response) => {
  if (process.env.TRUTHTRACK_ADMIN_PASSCODE?.trim()) {
    res.status(403).json({
      error: 'An admin passcode is already configured via server environment variables.',
    });
    return;
  }
  const store = ensureStore();
  if (store.adminHash && store.adminSalt) {
    res.status(403).json({ error: 'Admin access has already been claimed. Please sign in.' });
    return;
  }
  const email = sanitizeText(req.body?.email, 200).toLowerCase() || 'admin@truthtrack.local';
  const passcode = typeof req.body?.passcode === 'string' ? req.body.passcode : '';
  if (passcode.length < 8 || passcode.length > 128) {
    res.status(400).json({ error: 'Admin passcode must be at least 8 characters.' });
    return;
  }
  const { hash, salt } = hashSecret(passcode);
  store.adminHash = hash;
  store.adminSalt = salt;
  store.adminEmail = email;
  store.auditLog.unshift({
    id: `aud_${crypto.randomBytes(6).toString('hex')}`,
    actorEmail: email,
    action: 'Admin access initialized',
    createdAt: new Date().toISOString(),
  });
  saveStore(store);

  const token = signToken({
    sub: 'admin_master',
    email,
    name: 'Administrator',
    role: 'admin',
  });
  res.status(201).json({
    token,
    user: {
      id: 'admin_master',
      name: 'Administrator',
      email,
      role: 'admin',
      createdAt: new Date().toISOString(),
    },
  });
});

app.post('/api/admin/login', makeRateLimiter(10, 'admin-login'), (req: Request, res: Response) => {
  const passcode = typeof req.body?.passcode === 'string' ? req.body.passcode : '';
  const email = sanitizeText(req.body?.email, 200).toLowerCase();
  const envPass = process.env.TRUTHTRACK_ADMIN_PASSCODE?.trim();

  if (envPass) {
    const a = Buffer.from(passcode);
    const b = Buffer.from(envPass);
    const valid = a.length === b.length && crypto.timingSafeEqual(a, b);
    if (!valid) {
      res.status(401).json({ error: 'Invalid administrator passcode.' });
      return;
    }
    const adminEmail = email && isValidEmail(email) ? email : 'admin@truthtrack.local';
    const token = signToken({
      sub: 'admin_master',
      email: adminEmail,
      name: 'Administrator',
      role: 'admin',
    });
    res.json({
      token,
      user: {
        id: 'admin_master',
        name: 'Administrator',
        email: adminEmail,
        role: 'admin',
        createdAt: new Date().toISOString(),
      },
    });
    return;
  }

  const store = ensureStore();
  if (!store.adminHash || !store.adminSalt) {
    res.status(409).json({
      error: 'No administrator passcode has been set up yet. Complete first-run setup first.',
    });
    return;
  }
  if (!verifySecret(passcode, store.adminHash, store.adminSalt)) {
    res.status(401).json({ error: 'Invalid administrator passcode.' });
    return;
  }
  const adminEmail = store.adminEmail || 'admin@truthtrack.local';
  const token = signToken({
    sub: 'admin_master',
    email: adminEmail,
    name: 'Administrator',
    role: 'admin',
  });
  res.json({
    token,
    user: {
      id: 'admin_master',
      name: 'Administrator',
      email: adminEmail,
      role: 'admin',
      createdAt: new Date().toISOString(),
    },
  });
});

app.get('/api/admin/overview', requireAdmin, (_req: Request, res: Response) => {
  const store = ensureStore();
  res.json({
    users: store.users.map((u) => ({
      id: u.id,
      name: u.name,
      email: u.email,
      role: u.role,
      organization: u.organization,
      createdAt: u.createdAt,
    })),
    auditLog: store.auditLog.slice(0, 100),
    announcements: store.adminAnnouncements.slice(0, 20),
  });
});

app.post('/api/admin/audit', requireAdmin, (req: Request, res: Response) => {
  const actor = (req as Request & { authUser?: TokenPayload }).authUser!;
  const action = sanitizeText(req.body?.action, 160);
  const targetId = sanitizeText(req.body?.targetId, 80);
  const notes = sanitizeText(req.body?.notes, 500);
  if (!action) {
    res.status(400).json({ error: 'Action description is required.' });
    return;
  }
  const store = ensureStore();
  const entry: AdminAuditEntry = {
    id: `aud_${crypto.randomBytes(6).toString('hex')}`,
    actorEmail: actor.email,
    action,
    targetId: targetId || undefined,
    notes: notes || undefined,
    createdAt: new Date().toISOString(),
  };
  store.auditLog.unshift(entry);
  store.auditLog = store.auditLog.slice(0, 250);
  saveStore(store);
  res.status(201).json({ entry });
});

app.post('/api/admin/announcements', requireAdmin, (req: Request, res: Response) => {
  const actor = (req as Request & { authUser?: TokenPayload }).authUser!;
  const title = sanitizeText(req.body?.title, 120);
  const message = sanitizeText(req.body?.message, 600);
  if (!title || !message) {
    res.status(400).json({ error: 'Title and message are required.' });
    return;
  }
  const store = ensureStore();
  const item = {
    id: `ann_${crypto.randomBytes(6).toString('hex')}`,
    title,
    message,
    createdAt: new Date().toISOString(),
    author: actor.email,
  };
  store.adminAnnouncements.unshift(item);
  store.auditLog.unshift({
    id: `aud_${crypto.randomBytes(6).toString('hex')}`,
    actorEmail: actor.email,
    action: `Published announcement: ${title}`,
    createdAt: new Date().toISOString(),
  });
  saveStore(store);
  res.status(201).json({ announcement: item });
});

app.delete('/api/admin/users/:id', requireAdmin, (req: Request, res: Response) => {
  const actor = (req as Request & { authUser?: TokenPayload }).authUser!;
  const id = sanitizeText(req.params.id, 80);
  const store = ensureStore();
  const idx = store.users.findIndex((u) => u.id === id);
  if (idx === -1) {
    res.status(404).json({ error: 'User account not found.' });
    return;
  }
  const removed = store.users.splice(idx, 1)[0];
  store.auditLog.unshift({
    id: `aud_${crypto.randomBytes(6).toString('hex')}`,
    actorEmail: actor.email,
    action: `Removed user account (${removed.email})`,
    targetId: id,
    createdAt: new Date().toISOString(),
  });
  saveStore(store);
  res.json({ deleted: id });
});

app.get('/api/announcements', (_req: Request, res: Response) => {
  const store = ensureStore();
  res.json({ announcements: store.adminAnnouncements.slice(0, 10) });
});

// Unknown API routes return JSON 404
app.use('/api/*', (_req: Request, res: Response) => {
  res.status(404).json({ error: 'API endpoint not found.' });
});

async function startServer() {
  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.resolve(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`TruthTrack AI server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start TruthTrack AI server:', err);
  process.exit(1);
});
