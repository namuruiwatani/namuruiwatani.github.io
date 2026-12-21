import { createServer } from 'vite';
export const server = await createServer({ configFile: false, appType: 'custom', server: { middlewareMode: true, hmr: false, ws: false } });
export const routes = await server.ssrLoadModule('/src/utils/routing.ts');
export const data = await server.ssrLoadModule('/src/data/universeData.ts');
