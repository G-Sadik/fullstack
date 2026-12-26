const express = require('express');
const { Pool } = require('pg');
const { createClient } = require('redis');

const db = new Pool(); // reads PGHOST, PGUSER, PGPASSWORD, PGDATABASE
const redis = createClient({ url: process.env.REDIS_URL || 'redis://redis:6379' });
redis.on('error', e => console.error('Redis:', e.message));

const app = express();
app.use(express.json());
const wrap = fn => (req, res) => fn(req, res).catch(e => {
  console.error(e.message);
  res.status(500).json({ error: 'server error' });
});

app.get('/api/health', (req, res) => res.json({ status: 'UP' }));

app.get('/api/products', wrap(async (req, res) => {
  const cached = await redis.get('products');
  if (cached) return res.json(JSON.parse(cached));
  const { rows } = await db.query('SELECT * FROM products ORDER BY id');
  await redis.set('products', JSON.stringify(rows), { EX: 60 });
  res.json(rows);
}));

app.get('/api/orders', wrap(async (req, res) => {
  const { rows } = await db.query(
    `SELECT o.id, p.name, o.status FROM orders o
     JOIN products p ON p.id = o.product_id ORDER BY o.id DESC LIMIT 10`);
  res.json(rows);
}));

app.post('/api/orders', wrap(async (req, res) => {
  const productId = Number(req.body && req.body.productId);
  if (!Number.isInteger(productId) || productId < 1)
    return res.status(400).json({ error: 'valid productId is required' });
  const { rows } = await db.query(
    'INSERT INTO orders (product_id) SELECT id FROM products WHERE id = $1 RETURNING id',
    [productId]);
  if (!rows.length) return res.status(404).json({ error: 'product not found' });
  await redis.lPush('orders', String(rows[0].id));
  res.status(201).json(rows[0]);
}));

if (require.main === module) {
  redis.connect().then(() => app.listen(3000, () => console.log('API on 3000')));
}
module.exports = app;
