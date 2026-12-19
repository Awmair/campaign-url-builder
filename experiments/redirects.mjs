// Run with Node 22 or newer. Only the local loopback interface is used.
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { once } from 'node:events';

const source = '?utm_source=weekly&utm_medium=email&utm_campaign=may&gclid=Test%2B42';
const keys = [...new URLSearchParams(source).keys()];
const targets = {
  'path only': () => '/offer',
  'destination query only': () => '/offer?plan=pro',
  'original query only': url => '/offer' + url.search,
  'second question mark': url => '/offer?plan=pro' + url.search,
  'merged parameters': url => {
    const params = new URLSearchParams({ plan: 'pro' });
    // Forward only fields that belong at the destination.
    for (const key of keys) params.set(key, url.searchParams.get(key));
    return '/offer?' + params;
  },
};
const server = createServer((req, res) => {
  const url = new URL(req.url, 'http://127.0.0.1');
  if (url.pathname === '/offer') return res.end(url.search);
  const [, code, index] = url.pathname.split('/');
  const target = Object.values(targets)[Number(index)];
  if (![301, 302, 307, 308].includes(Number(code)) || !target) {
    return res.writeHead(404).end();
  }
  res.writeHead(Number(code), { Location: target(url), 'Cache-Control': 'no-store' });
  res.end();
});

server.listen(0, '127.0.0.1');
await once(server, 'listening');
try {
  const origin = 'http://127.0.0.1:' + server.address().port;
  console.log('status,location_rule,utm_source,utm_medium,utm_campaign,gclid,plan,received_query');
  for (const code of [301, 302, 307, 308]) {
    for (const [i, rule] of Object.keys(targets).entries()) {
      const response = await fetch(origin + '/' + code + '/' + i + source, {
        signal: AbortSignal.timeout(3000),
      });
      assert.equal(response.redirected, true);
      assert.equal(response.status, 200);
      const received = await response.text();
      const params = new URLSearchParams(received);
      const values = ['weekly', 'email', 'may', 'Test+42', 'pro'];
      const matches = [...keys, 'plan'].map((key, n) =>
        Number(params.getAll(key).length === 1 && params.get(key) === values[n]));
      console.log([code, rule, ...matches, received].join(','));
    }
  }
} finally {
  server.close();
}
