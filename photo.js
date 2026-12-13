import crypto from 'node:crypto';
import { redis, guard, validId } from './_lib.js';

export const config = { api: { bodyParser: { sizeLimit: '2mb' } } };

export default async function handler(req, res) {
  if (!guard(req, res)) return;
  try {
    if (req.method === 'GET') {
      const id = req.query.id;
      if (!validId(id)) return res.status(400).end();
      const data = await redis('GET', 'photo:' + id);
      if (!data) return res.status(404).end();
      const m = /^data:(image\/(?:jpeg|png|webp));base64,(.+)$/.exec(data);
      if (!m) return res.status(404).end();
      res.setHeader('Content-Type', m[1]);
      res.setHeader('Cache-Control', 'private, max-age=86400');
      return res.status(200).send(Buffer.from(m[2], 'base64'));
    }

    if (req.method === 'POST') {
      const data = (req.body && req.body.data) || '';
      if (!/^data:image\/(jpeg|png|webp);base64,/.test(data)) return res.status(400).json({ error: '画像ではありません' });
      if (data.length > 1_500_000) return res.status(413).json({ error: '画像が大きすぎます' });
      const id = crypto.randomUUID();
      await redis('SET', 'photo:' + id, data);
      return res.status(200).json({ id });
    }

    res.status(405).json({ error: 'Method not allowed' });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
}
