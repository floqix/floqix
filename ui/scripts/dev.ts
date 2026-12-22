// `npm run dev`: runs the app with its page served by Vite's dev server instead of built
// into dist/, so a change to the page's code reaches the open app as you save it,
// without reloading the page: Vite swaps in the module that changed, and React Fast
// Refresh redraws it, keeping each component's state unless the change altered the
// component's hooks. claude's runs aren't touched, as they run in the main process.
//
// Anything after `--` goes to Electron, as with `npm start`, such as --hidden and the
// other flags in "Checking the app" in the run-floqix skill, or --review=<Name>.
//
// `npm run canary` runs this with --instance=canary: a separate copy of the app, with
// data of its own, for trying out changes beside the copy you work in (see main.ts). It
// runs here rather than as `npm start` does, because building the page anew would
// replace the files in dist/ that a copy started with `npm start` is running on.
//
// The app reads some of its code only as it starts: the main process's, and
// vite.config.ts, which is read here. Once any of it changes, the open app takes in no
// more changes, and stays as it was until you restart it (see lib/dev-server/devServer.ts).
// preload.ts is built as the app starts (see build-preload.ts), so a restart takes in its
// changes too.
import { spawn } from 'node:child_process';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import viteConfig from '../vite.config.ts';
import { buildPreload } from './build-preload.ts';
import { DevServer } from './lib/dev-server/devServer.ts';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

const server = await DevServer.create(root, viteConfig);
await server.listen();
server.printUrls();
const page = server.resolvedUrls?.local[0];
if (!page) throw new Error("Vite's dev server didn't say where it's listening.");

// The preload the app starts with (see the top of this file).
await buildPreload();

// The electron package names Electron's executable for this system.
const electron: string = createRequire(import.meta.url)('electron');
const app = spawn(electron, [root, `--dev-server=${page}`, ...process.argv.slice(2)], {
  stdio: 'inherit',
});

// Closing the app stops the server; stopping this script, such as with Ctrl+C, closes
// the app.
app.on('exit', async (code) => {
  await server.close();
  process.exit(code ?? 0);
});
for (const signal of ['SIGINT', 'SIGTERM', 'SIGHUP']) process.on(signal, () => app.kill());
