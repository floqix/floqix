// The files of the app's page that the style checks read (see check-colors.ts and
// check-text-styles.ts): its code and its CSS, in src/, each with its comments blanked,
// keeping the lines where they were, as a comment may name what a check looks for.
import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';

// A file a check reads: its path from app/ui/, such as src/index.css, whether it's CSS, and its
// text, with its comments blanked.
export type SourceFile = { where: string; css: boolean; text: string };

export class SourceFiles {
  // The app's folder, app/ui/, and its src/.
  private static readonly ROOT = path.resolve(import.meta.dirname, '..', '..');
  static readonly SRC = path.join(SourceFiles.ROOT, 'src');

  // Each file of code or CSS in src/, but those a check ignores, each named by its path from
  // src/, such as index.css, or by its folder's, which ends in a slash, such as
  // components/ui/.
  static *read(ignored: string[]): Generator<SourceFile> {
    for (const entry of readdirSync(SourceFiles.SRC, { recursive: true, withFileTypes: true })) {
      if (!entry.isFile() || !/\.(jsx?|tsx?|css)$/.test(entry.name)) continue;
      const file = path.join(entry.parentPath, entry.name);
      const where = path.relative(SourceFiles.ROOT, file).split(path.sep).join('/');
      if (ignored.some((skip) => where.startsWith(`src/${skip}`))) continue;
      const css = file.endsWith('.css');
      yield { where, css, text: SourceFiles.withoutComments(readFileSync(file, 'utf8'), css) };
    }
  }

  // text with each of its characters but its line breaks made a space, so that what comes
  // after it stays on its line.
  static blank(text: string) {
    return text.replace(/[^\n]/g, ' ');
  }

  // text, a file's, with its comments blanked: each /* … */, and in code, // to the end of
  // its line, unless a colon comes just before it, as in a URL.
  static withoutComments(text: string, css: boolean) {
    const blocks = text.replace(/\/\*[\s\S]*?\*\//g, SourceFiles.blank);
    return css ? blocks : blocks.replace(/(^|[^:])\/\/.*$/gm, (match, before: string) => before + SourceFiles.blank(match.slice(before.length)));
  }
}
