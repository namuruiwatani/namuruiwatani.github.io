import { copyFile, mkdir } from 'node:fs/promises';
await copyFile('dist/index.html', 'dist/404.html');
for (const route of ['works', 'about', 'contact', 'works/yuni', 'works/amane']) {
  await mkdir('dist/' + route, { recursive: true });
  await copyFile('dist/index.html', 'dist/' + route + '/index.html');
}
