import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  // Relative asset paths, because Electron loads dist/index.html from disk.
  base: './',
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: { '@': path.resolve(import.meta.dirname, 'src') },
  },
  build: {
    // A source map beside the page's bundle in dist/, so the e2e tests' coverage counts
    // the lines of the files the page is built from (see "Coverage" in e2e/CLAUDE.md), and so
    // that what the hang log says of the bundle's code can be traced to those files (see
    // src/lib/hang-log/CLAUDE.md). The installers leave it out (see electron-builder.ts).
    sourcemap: true,
    rolldownOptions: {
      output: {
        // Names each file of the bundle. Chromium says which code ran in a long animation frame,
        // for the Performance page, only when the code's URL is an http:, https:, blob: or data:
        // one, and Electron loads the page's from file:. Chromium takes the name in this comment
        // for the URL, there, in stack traces and in DevTools, and loads nothing from it, as a
        // blob: URL leads only to what the page itself made one for. The e2e tests' coverage
        // turns the name back into the file (see CoverageRecorder in e2e/lib/main-process/lib/).
        postFooter: (chunk) => `//# sourceURL=blob:floqix/${chunk.fileName}`,
      },
      plugins: [
        {
          // Has the comment that says where a file's source map is give its whole URL, as DevTools
          // would otherwise look for the map beside the name above, where there's nothing. The
          // files have their own names by then, which are hashes of what's in them, so a commit's
          // bundle still has the same name whichever folder it's built in (see "Which code it was"
          // in src/lib/hang-log/CLAUDE.md).
          name: 'floqix:source-map-urls',
          generateBundle(_options, bundle) {
            for (const file of Object.values(bundle)) {
              if (file.type !== 'chunk' || !file.sourcemapFileName) continue;
              const map = pathToFileURL(path.resolve(import.meta.dirname, 'dist', file.sourcemapFileName)).href;
              file.code = file.code.replace(/(?<=\n\/\/# sourceMappingURL=)\S+$/, () => map);
            }
          },
        },
      ],
    },
  },
});
