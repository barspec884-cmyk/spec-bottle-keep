import { redis, guard, validId } from './_lib.js';

const FIELDS = ['id', 'cid', 'name', 'kana', 'company', 'email', 'card', 'brand', 'opened', 'exp', 'loc', 'visit',
  'memo', 'status', 'photoId', 'tagAt', 'noticeAt', 'createdAt', 'updatedAt'];

function clean(d) {
  const o = {};
  for (const k of FIELDS) if (d[k] !== undefined) o[k] = String(d[k]).slice(0, 4000);
  return o;
}

export default async function handler(req, res) {
  if (!guard(req, res)) return;
  res.setHeader('Cache-Control', 'no-store');
  try {
    if (req.method === 'GET') {
      const all = (await redis('HGETALL', 'keeps')) || [];
      const keeps = [];
      for (let i = 1; i < all.length; i += 2) {
        try { keeps.push(JSON.parse(all[i])); } catch (e) { /* 壊れた行は飛ばす */ }
      }
      return res.status(200).json({ keeps });
    }

    if (req.method === 'POST') {
      const body = req.body || {};
      if (!validId(body.id)) return res.status(400).json({ error: 'id が正しくありません' });
      let data = clean(body);
      if (req.query.merge) {
        const old = await redis('HGET', 'keeps', body.id);
        if (!old) return res.status(404).json({ error: '記録が見つかりません' });
        data = { ...JSON.parse(old), ...data };
      }
      if (!data.name || !data.brand) return res.status(400).json({ error: 'お名前と銘柄は必須です' });
      data.updatedAt = new Date().toISOString();
      await redis('HSET', 'keeps', body.id, JSON.stringify(data));
      return res.status(200).json({ ok: true });
    }

    if (req.method === 'DELETE') {
      const id = req.query.id;
      if (!validId(id)) return res.status(400).json({ error: 'id が正しくありません' });
      const old = await redis('HGET', 'keeps', id);
      if (old) {
        try { const p = JSON.parse(old).photoId; if (validId(p)) await redis('DEL', 'photo:' + p); } catch (e) {}
      }
      await redis('HDEL', 'keeps', id);
      return res.status(204).end();
    }

    res.status(405).json({ error: 'Method not allowed' });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
}
