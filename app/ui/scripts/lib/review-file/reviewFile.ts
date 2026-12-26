// The one HTML file that a design review is built into (see "Design reviews" in
// src/pages/CLAUDE.md), which Claude reports as a preview, so you open the review in the
// side panel of the chat it was made in, rather than in a window of its own.
//
// The panel shows a preview's file alone, so the file holds the review's whole page: its
// code, its styles and its fonts. It runs outside the app's window, so what the page asks
// the main process for is mocked (see src/reviewRenderer.ts).
import { mkdirSync, readdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { build, type Rolldown } from 'vite';
import viteConfig from '../../../vite.config.ts';
import { ArtifactsFolder } from './artifactsFolder.ts';
import { InlinePage } from './inlinePage.ts';

export class ReviewFile {
  // The app's folder, app/ui/, with the reviews in src/pages/.
  private static readonly ROOT = path.resolve(import.meta.dirname, '..', '..', '..');
  private static readonly PAGES = path.join(ReviewFile.ROOT, 'src', 'pages');

  // The end of the name of a review's main file, which is in a folder of its own in
  // src/pages/ (see ReviewPage).
  private static readonly MAIN_FILE = /Review\.tsx$/;

  // The reviews there are to build, each by its main file's name, such as
  // UnreadIndicatorReview.
  static names() {
    return readdirSync(ReviewFile.PAGES, { withFileTypes: true })
      .filter((entry) => entry.isDirectory())
      .flatMap((folder) => readdirSync(path.join(ReviewFile.PAGES, folder.name)))
      .filter((file) => ReviewFile.MAIN_FILE.test(file))
      .map((file) => path.basename(file, '.tsx'));
  }

  // Builds the review named name into its file, in place of the one from its last build,
  // and resolves with the file's absolute path. The file goes with the project's other
  // artifacts, where the user can still open it once the review's code, and the worktree
  // it's built in, are gone.
  static async build(name: string) {
    const parts = await ReviewFile.bundle();
    const file = path.join(ArtifactsFolder.of(ReviewFile.ROOT), `${name}.html`);
    mkdirSync(path.dirname(file), { recursive: true });
    writeFileSync(file, InlinePage.html(name, ReviewFile.script(parts), ReviewFile.styles(parts)));
    return file;
  }

  // The page's script and its CSS, as Vite bundles them with the app's own config: each in
  // one piece, with the fonts written into the CSS, whatever their size, and nothing written
  // to disk.
  private static async bundle() {
    const built = await build({
      ...viteConfig,
      configFile: false,
      root: ReviewFile.ROOT,
      logLevel: 'warn',
      build: {
        write: false,
        assetsInlineLimit: () => true,
        cssCodeSplit: false,
        rolldownOptions: {
          input: path.join(ReviewFile.ROOT, 'src', 'reviewRenderer.ts'),
          output: { codeSplitting: false },
        },
      },
    });
    if (Array.isArray(built) || !('output' in built)) throw new Error('Vite built more than the one page.');
    return built.output;
  }

  private static script(parts: Rolldown.RolldownOutput['output']) {
    return parts[0].code;
  }

  private static styles(parts: Rolldown.RolldownOutput['output']) {
    return parts.flatMap((part) => (part.type === 'asset' && part.fileName.endsWith('.css') ? [String(part.source)] : [])).join('\n');
  }
}
