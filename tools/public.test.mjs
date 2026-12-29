import test from 'node:test';
import assert from 'node:assert/strict';
import { once } from 'node:events';
import { readFileSync } from 'node:fs';
import { safe } from './check.mjs';
import { render, server } from './preview.mjs';

test('offline page embeds all three styles and icon', () => {
  const html = render();
  for (const name of ['bulletin', 'relationship', 'settings-sign-out.module'])
    assert.ok(html.includes(readFileSync('app/' + name + '.css', 'utf8')));
  assert.match(html, /data:image\/svg\+xml;base64,/);
  assert.doesNotMatch(html, /<script|<form|https?:\/\//i);
});
test('same mobile breakpoint as the public hook', () => {
  const hook = readFileSync('hooks/use-mobile.ts', 'utf8');
  const width = Number(hook.match(/MOBILE_BREAKPOINT = (\d+)/)[1]);
  assert.ok(render().includes('max-width:' + (width - 1) + 'px'));
});
test('preview serves only the test page', async t => {
  const app = server().listen(0, '127.0.0.1');
  t.after(() => app.close());
  await once(app, 'listening');
  const url = 'http://127.0.0.1:' + app.address().port;
  assert.equal(await (await fetch(url)).text(), render());
  for (const path of ['/.env.local', '/.git/config', '/api/app', '/tools/check.mjs'])
    assert.equal((await fetch(url + path)).status, 404);
});
test('rejects non-public paths and synthetic secrets', () => {
  for (const path of ['.env', 'db/raw.ts', 'chat.jsonl', 'app/api/app/route.ts'])
    assert.equal(safe(path, ''), false);
  assert.equal(safe('.env.example', 'VARIABLE=example'), false);
  assert.equal(safe('README.md', 'ghp_' + 'a'.repeat(32)), false);
  assert.equal(safe('README.md', ['example', 'example.invalid'].join('@')), false);
  assert.equal(safe('.env.example', 'VARIABLE='), true);
  assert.equal(safe('.env.example', ['API_KEY=', 'OTHER_KEY='].join('\n')), true);
});
