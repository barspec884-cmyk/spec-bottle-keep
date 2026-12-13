import { redis, dbConfigured, hasRedisUrlOnly } from './_lib.js';

// 設定の確認用（中身の値は返さず、OKかどうかだけ返す）
export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  const out = { password: Boolean(process.env.STAFF_PASSWORD), db: dbConfigured(), dbOk: false, redisCloud: hasRedisUrlOnly() };
  if (out.db) {
    try { out.dbOk = (await redis('PING')) === 'PONG'; } catch (e) { out.dbError = String(e.message).slice(0, 200); }
  }
  res.status(200).json(out);
}
