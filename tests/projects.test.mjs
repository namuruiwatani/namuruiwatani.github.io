import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import { server, routes, data } from './load.mjs';
after(() => server.close());
test('round-trip project links', () => {
  for (const project of data.PROJECTS) {
    const path = routes.buildAppPath('works', { projectId: project.id });
    assert.equal(routes.parseAppUrl(path).projectId, project.id);
  }
  assert.equal(routes.parseAppUrl('/works/missing').view, 'not-found');
});
