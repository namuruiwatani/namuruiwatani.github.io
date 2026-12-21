import { readFile, access } from 'node:fs/promises';
import assert from 'node:assert/strict';

const index = await readFile('dist/index.html', 'utf8');
for (const page of ['404.html', 'works/index.html', 'about/index.html', 'contact/index.html',
  'works/yuni/index.html', 'works/amane/index.html']) {
  assert.equal(await readFile('dist/' + page, 'utf8'), index, 'Unexpected entry: ' + page);
}

const assets = [...index.matchAll(/(?:src|href)="(\/assets\/[^"]+)"/g)];
assert.ok(assets.length > 0, 'Missing root-relative build assets');
for (const [, asset] of assets) await access('dist' + asset);
await access('dist/og-image.jpg');
console.log('Pages entry points and build assets verified.');
