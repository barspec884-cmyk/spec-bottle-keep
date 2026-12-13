import { redis, guard } from './_lib.js';

export default async function handler(req, res) {
  if (!guard(req, res)) return;
  res.setHeader('Cache-Control', 'no-store');
  try {
    if (req.method === 'GET') {
      const v = await redis('GET', 'settings:notice');
      return res.status(200).json(v ? JSON.parse(v) : {});
    }
    if (req.method === 'POST') {
      const b = req.body || {};
      const d = { sub: String(b.sub || '').slice(0, 300), body: String(b.body || '').slice(0, 5000) };
      await redis('SET', 'settings:notice', JSON.stringify(d));
      return res.status(200).json(d);
    }
    res.status(405).json({ error: 'Method not allowed' });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
}
