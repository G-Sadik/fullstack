const { Pool } = require('pg');
const { createClient } = require('redis');

const db = new Pool();
const redis = createClient({ url: process.env.REDIS_URL || 'redis://redis:6379' });
redis.on('error', e => console.error('Redis:', e.message));

async function main() {
  await redis.connect();
  console.log('Worker waiting for orders');
  while (true) {
    const job = await redis.brPop('orders', 0);
    await new Promise(r => setTimeout(r, 5000)); // pretend to pack the order
    await db.query("UPDATE orders SET status = 'COMPLETED' WHERE id = $1", [job.element]);
    console.log('Completed order', job.element);
  }
}
main().catch(e => { console.error(e); process.exit(1); });
