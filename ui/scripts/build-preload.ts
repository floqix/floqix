// Builds preload.ts into dist/preload.cjs, which main.ts gives the window as its preload.
// Electron runs a preload in a sandbox that runs only JavaScript and can load no file
// but the electron module, so the preload and whatever it imports go into one file of
// CommonJS, without their types. `npm run build` runs this after Vite builds the page
// into dist/, and `npm run dev` before it starts the app (see dev.ts).
import path from 'node:path';
import { build } from 'vite';

const root = path.resolve(import.meta.dirname, '..');

export async function buildPreload() {
  await build({
    root,
    configFile: false,
    logLevel: 'warn',
    build: {
      outDir: 'dist',
      // The page's build is in dist/ too.
      emptyOutDir: false,
      copyPublicDir: false,
      minify: false,
      // So that an error in the preload points to its line in preload.ts.
      sourcemap: 'inline',
      lib: { entry: path.join(root, 'preload.ts'), formats: ['cjs'], fileName: () => 'preload.cjs' },
      rolldownOptions: { external: ['electron'] },
    },
  });
}

// Run on its own, as `npm run build` does, rather than imported.
if (process.argv[1] && path.resolve(process.argv[1]) === import.meta.filename) await buildPreload();
