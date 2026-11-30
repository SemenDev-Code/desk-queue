import { access, mkdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { createQueueServer } from './server.mjs';

const host = '127.0.0.1';
const port = 4175;
const data = new URL('../data/', import.meta.url);

try {
  await access(new URL('../dist/index.html', import.meta.url));
} catch {
  console.error('Build the demo with npm run build, then run npm start.');
  process.exit(1);
}

await mkdir(data, { recursive: true });
const server = createQueueServer({ databasePath: fileURLToPath(new URL('queue.sqlite', data)) });
server.listen(port, host, () => {
  console.log(`Desk Queue is running at http://${host}:${port}`);
});
