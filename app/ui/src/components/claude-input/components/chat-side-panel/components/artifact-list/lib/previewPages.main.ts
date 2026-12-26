// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: the page of a preview Claude made, a page it wrote for you to look at (see
// PreviewArtifact in src/lib/bridge.ts), as its file on the local machine holds it now, for the preview's card
// and view in the chat's side panel (see ArtifactList.main.ts).
import { readFile, stat } from 'node:fs/promises';
import path from 'node:path';
import type { PreviewPage } from '../../../../../../../lib/bridge.ts';

export class PreviewPages {
  // The biggest page the panel shows, in bytes. A page holds its styles, scripts and
  // images, as the panel shows its file alone, which a mockup's keep to a few MB.
  private static readonly MOST_BYTES = 20 * 1024 * 1024;

  // The end of a page's file's name: .html or .htm, in any case, as Claude reports it (see
  // ReportArtifactTool in src/lib/app-mcp-server/).
  private static readonly PAGE = /\.html?$/i;

  // Whether file, which comes from the page, is an absolute path to a page.
  static isPage(file: unknown): file is string {
    return typeof file === 'string' && path.isAbsolute(file) && PreviewPages.PAGE.test(file);
  }

  // The page in file, as it holds it now, or why it can't be shown (see PreviewPage). The
  // file comes from the page, so it's checked first: nothing is read but an absolute path
  // to a page.
  static async read(file: unknown): Promise<PreviewPage> {
    if (!PreviewPages.isPage(file)) return { unavailable: 'not-a-page' };
    try {
      const found = await stat(file);
      if (!found.isFile()) return { unavailable: 'not-found' };
      if (found.size > PreviewPages.MOST_BYTES) return { unavailable: 'too-big' };
      return { html: await readFile(file, 'utf8') };
    } catch {
      return { unavailable: 'not-found' };
    }
  }
}
