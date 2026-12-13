// 共通の部品：データベース（Upstash Redis）とログインの確認
import crypto from 'node:crypto';

// Upstash の接続情報（名前の前に何か付いていても見つける）
function findEnv(ends) {
  for (const e of ends) if (process.env[e]) return process.env[e];
  const k = Object.keys(process.env).find((k) => ends.some((e) => k.endsWith('_' + e)) && !k.includes('READ_ONLY'));
  return k ? process.env[k] : '';
}
const URL_ = findEnv(['KV_REST_API_URL', 'UPSTASH_REDIS_REST_URL']);
const TOKEN = findEnv(['KV_REST_API_TOKEN', 'UPSTASH_REDIS_REST_TOKEN']);
export const dbConfigured = () => Boolean(URL_ && TOKEN);
export const hasRedisUrlOnly = () => !URL_ && Object.keys(process.env).some((k) => k.endsWith('REDIS_URL') || k === 'KV_URL');

export async function redis(...cmd) {
  if (!URL_ || !TOKEN) throw new Error('データベースが接続されていません（Upstash を接続してください）');
  const r = await fetch(URL_, {
    method: 'POST',
    headers: { Authorization: `Bearer ${TOKEN}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(cmd),
  });
  let j;
  try { j = await r.json(); } catch (e) { throw new Error('データベースから正しい返事がありません（' + r.status + '）'); }
  if (j.error) throw new Error(j.error);
  return j.result;
}

const SECRET = () => process.env.SESSION_SECRET || process.env.STAFF_PASSWORD || '';
const DAYS = 30;

function sign(v) {
  return crypto.createHmac('sha256', SECRET()).update(v).digest('hex');
}

export function makeCookie() {
  const exp = String(Date.now() + DAYS * 864e5);
  const val = `${exp}.${sign(exp)}`;
  return `sk=${val}; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=${DAYS * 86400}`;
}

export const clearCookie = 'sk=; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=0';

export function isLoggedIn(req) {
  const m = /(?:^|;\s*)sk=([^;]+)/.exec(req.headers.cookie || '');
  if (!m || !SECRET()) return false;
  const [exp, sig] = m[1].split('.');
  if (!exp || !sig || Number(exp) < Date.now()) return false;
  const good = sign(exp);
  return sig.length === good.length && crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(good));
}

export function samePassword(a, b) {
  const x = crypto.createHash('sha256').update(String(a)).digest();
  const y = crypto.createHash('sha256').update(String(b)).digest();
  return crypto.timingSafeEqual(x, y);
}

// ログインしていなければ 401 を返して false
export function guard(req, res) {
  if (isLoggedIn(req)) return true;
  res.status(401).json({ error: 'ログインが必要です' });
  return false;
}

export const validId = (id) => typeof id === 'string' && /^[A-Za-z0-9_-]{1,80}$/.test(id);
