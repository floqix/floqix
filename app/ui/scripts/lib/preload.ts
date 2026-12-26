// preload.ts, which main.ts gives the window as its preload. Electron runs a preload in a
// sandbox that runs only JavaScript and can load no file but the electron module, so the
// preload and whatever it imports are built into one file of CommonJS, without their types.
import path from 'node:path';
import { build } from 'vite';

export class Preload {
  private static readonly ROOT = path.resolve(import.meta.dirname, '..', '..');

  // Builds it into dist/preload.cjs.
  static async build() {
    await build({
      root: Preload.ROOT,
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
        lib: { entry: path.join(Preload.ROOT, 'preload.ts'), formats: ['cjs'], fileName: () => 'preload.cjs' },
        rolldownOptions: { external: ['electron'] },
      },
    });
  }
}
