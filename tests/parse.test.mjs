import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import { server, routes, data } from './load.mjs';
after(() => server.close());
test('resolve top-level routes', () => {
  for (const [path, view] of [['/', 'home'], ['/works/', 'works'], ['/about', 'about'], ['/contact', 'contact']]) {
    assert.equal(routes.parseAppUrl(path).view, view);
  }
  assert.equal(routes.parseAppUrl('/unknown').view, 'not-found');
});
