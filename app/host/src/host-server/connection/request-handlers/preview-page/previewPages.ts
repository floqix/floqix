// The pages Claude makes on this host for you to look at, its previews, which the app
// shows on the local machine: each read from its file as the file holds it now, when the
// app asks (see previewPage in Requests).
import { readFile, stat } from 'node:fs/promises';
import path from 'node:path';
import type { PreviewPage } from '../../../../protocol/interfaces/PreviewPage.ts';

export class PreviewPages {
  // The biggest page the app shows, in bytes, as PreviewPages in the app's artifact-list
  // has it for a page on the local machine.
  private static readonly MOST_BYTES = 20 * 1024 * 1024;

  // The end of a page's file's name: .html or .htm, in any case.
  private static readonly PAGE = /\.html?$/i;

  // The page in file, or why it can't be shown. Nothing is read but an absolute path to a
  // page, whatever the app asks for.
  static async read(file: string): Promise<PreviewPage> {
    if (!path.isAbsolute(file) || !PreviewPages.PAGE.test(file)) return { unavailable: 'not-a-page' };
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
