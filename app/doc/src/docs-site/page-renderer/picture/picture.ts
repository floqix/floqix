import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { WebpFile } from './webpFile.ts';

// A picture of the app on a page, a WebP file in images/. It has twice the pixels of the size it's
// shown at, so that it's sharp on a high-density screen. One that would be too small to read on a
// phone has another beside it for narrow screens, whose name ends in -narrow.
export class Picture {
  // Its file, such as images/tasks.webp, relative to the documentation's folder, and once it's
  // published, to its home page.
  readonly file: string;
  // The size it's shown at where there's room, in CSS pixels.
  readonly width: number;
  readonly height: number;
  // The one for narrow screens, when there is one.
  readonly narrow?: Picture;

  // folder is the documentation's, app/doc/.
  constructor(folder: string, file: string) {
    if (!existsSync(join(folder, file))) throw new Error(`There's no ${file}.`);
    const webp = new WebpFile(readFileSync(join(folder, file)));
    this.file = file;
    this.width = Math.round(webp.width / 2);
    this.height = Math.round(webp.height / 2);
    const narrow = file.replace(/\.webp$/, '-narrow.webp');
    if (existsSync(join(folder, narrow))) this.narrow = new Picture(folder, narrow);
  }
}
