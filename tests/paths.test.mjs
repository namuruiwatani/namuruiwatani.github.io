import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import { server, routes, data } from './load.mjs';
after(() => server.close());
test('build canonical paths', () => {
  assert.equal(routes.buildAppPath('home'), '/');
  assert.equal(routes.buildAppPath('about'), '/about');
  assert.equal(routes.buildAppPath('contact'), '/contact');
  assert.equal(routes.normalizePathname('/works///'), '/works');
});
