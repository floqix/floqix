import { readFileSync } from 'node:fs';
import { basename, join } from 'node:path';
import { Html } from '../html/html.ts';

// The icons in icons/, drawn into the pages' HTML rather than as images of their own, so that each
// takes its colour from the text around it, or from the stylesheet, in the light and the dark theme.
export class Icons {
  private readonly folder: string;
  // The logo's folder, docs/logo/.
  private readonly logoFolder: string;

  constructor(folder: string, logoFolder: string) {
    this.folder = folder;
    this.logoFolder = logoFolder;
  }

  // An icon by its file's name without .svg, such as task-statuses/done. Screen readers skip it
  // unless it has a label, which one that stands for a word needs.
  html(name: string, label?: string) {
    const svg = readFileSync(join(this.folder, `${name}.svg`), 'utf8').trim();
    const spoken = label ? `role="img" aria-label="${Html.escape(label)}"` : 'aria-hidden="true"';
    return svg.replace('<svg xmlns="http://www.w3.org/2000/svg"', `<svg class="icon icon-${basename(name)}" ${spoken}`);
  }

  // Floqix's logo without its name, which goes beside it.
  logo() {
    const svg = readFileSync(join(this.logoFolder, 'floqix-mark-light.svg'), 'utf8').trim();
    return svg.replace('<svg', '<svg aria-hidden="true"');
  }
}
