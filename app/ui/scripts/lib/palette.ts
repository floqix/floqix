// The app's colours by name, as src/styles/colors.css sets them, for the colour check (see
// colorCheck.ts).
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { SourceFiles } from './sourceFiles.ts';

export class Palette {
  private static readonly CSS = readFileSync(path.join(SourceFiles.SRC, 'styles', 'colors.css'), 'utf8');
  private static readonly SHADCN_THEME = readFileSync(path.join(SourceFiles.SRC, 'index.css'), 'utf8');

  // The palette's names: each --color-<name> and --shadow-<name> in colors.css.
  static readonly COLORS = [...Palette.CSS.matchAll(/^\s*--color-([a-z0-9-]+):/gm)].map((match) => match[1]);
  static readonly SHADOWS = [...Palette.CSS.matchAll(/^\s*--shadow-([a-z0-9-]+):/gm)].map((match) => match[1]);

  // shadcn/ui's colour names that the palette leaves alone.
  static readonly SHADCN_ONLY = [...Palette.SHADCN_THEME.matchAll(/--color-([a-z0-9-]+):/g)]
    .map((match) => match[1])
    .filter((name) => !Palette.COLORS.includes(name));
}
