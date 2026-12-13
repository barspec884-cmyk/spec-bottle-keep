import { makeCookie, clearCookie, samePassword } from './_lib.js';

export default async function handler(req, res) {
  if (req.method === 'DELETE') {
    res.setHeader('Set-Cookie', clearCookie);
    return res.status(204).end();
  }
  if (req.method !== 'POST') return res.status(405).json({ error: 'POST only' });

  const pass = process.env.STAFF_PASSWORD;
  if (!pass) return res.status(500).json({ error: 'パスワードが設定されていません（STAFF_PASSWORD）' });

  // 総当たり対策で少し待たせる
  await new Promise((r) => setTimeout(r, 400));
  const given = (req.body && req.body.password) || '';
  if (!samePassword(given, pass)) return res.status(401).json({ error: 'パスワードが違います' });

  res.setHeader('Set-Cookie', makeCookie());
  res.status(200).json({ ok: true });
}
