import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import { server, routes, data } from './load.mjs';
after(() => server.close());
const meta = await server.ssrLoadModule('/src/seo/useDocumentMeta.ts');
test('describe project pages and unknown routes', () => {
  const origin = 'https://namuruiwatani.github.io';
  for (const project of data.PROJECTS) {
    const result = meta.buildMetaDescriptor('works', project.id, origin, '/works');
    assert.equal(result.canonicalPath, '/works/' + project.id);
    assert.ok(result.jsonLd);
  }
  assert.equal(meta.buildMetaDescriptor('not-found', null, origin, '/missing').robots, 'noindex, follow');
});
