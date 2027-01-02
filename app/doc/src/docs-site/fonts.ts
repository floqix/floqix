import { copyFileSync } from 'node:fs';
import { join } from 'node:path';

// The documentation's typefaces, the app's own: Geist for words and Geist Mono for commands. Their npm
// packages have them, and only the Latin letters of each are published, with its license beside it, as
// that asks (the SIL Open Font License, section 2).
export class Fonts {
  // packages is the node_modules folder they're installed in.
  static copyTo(folder: string, packages: string) {
    for (const name of ['geist', 'geist-mono']) {
      const source = join(packages, '@fontsource-variable', name);
      copyFileSync(join(source, 'files', `${name}-latin-wght-normal.woff2`), join(folder, `${name}.woff2`));
      copyFileSync(join(source, 'LICENSE'), join(folder, `${name}-license.txt`));
    }
  }
}
