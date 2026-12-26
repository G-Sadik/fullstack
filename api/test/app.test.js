const test = require('node:test');
const assert = require('node:assert');
const app = require('../server');

test('API health and input check', async () => {
  const server = app.listen(0);
  const url = `http://localhost:${server.address().port}/api`;
  try {
    assert.strictEqual((await fetch(url + '/health')).status, 200);
    assert.strictEqual((await fetch(url + '/orders', { method: 'POST' })).status, 400);
  } finally {
    server.close();
  }
});
