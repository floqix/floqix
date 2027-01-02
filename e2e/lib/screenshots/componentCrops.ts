import fs from 'node:fs';
import path from 'node:path';
import type { PageBox } from '../interfaces/PageBox.ts';
import type { MeasuredCrop } from '../interfaces/MeasuredCrop.ts';
import { Pieces } from '../pieces.ts';
import { Png, type Image } from '../png/png.ts';

// The crops of the reference screenshots that the components' screenshots/ folders hold,
// one for each way a component can look (see "A component's screenshots" in
// app/ui/CLAUDE.md). Each is cut from a Windows reference screenshot, where a test asks
// for it (see Crop), and only on Windows, where the page is laid out as that screenshot
// shows it. As with a reference screenshot, a crop that's missing or out of date fails the
// check, with the new one in results/crops/, in the folder it goes in, to copy into place.
export class ComponentCrops {
  private static readonly COMPONENTS = path.join(import.meta.dirname, '..', '..', '..', 'app', 'ui', 'src', 'components');
  private static readonly RESULTS = path.join(import.meta.dirname, '..', '..', 'results', 'crops');
  // The system the crops are cut on, whose reference screenshots they're cut from.
  private static readonly SYSTEM = 'win32';
  // How far past what it shows a crop reaches on each side, in pixels.
  static readonly MARGIN = 8;

  // What's wrong with crops, cut from reference, the PNG of the reference screenshot
  // named name, which the screenshot just taken matches: each that's missing or differs
  // from the one in its folder, a sentence each. On a system other than Windows, only that
  // each component's folder is there, as the crops can't be cut there.
  static problems(name: string, reference: Buffer, crops: MeasuredCrop[]) {
    const image = ComponentCrops.cutHere() ? Png.decode(reference) : undefined;
    return crops.flatMap((crop) => {
      const folder = path.join(ComponentCrops.COMPONENTS, crop.component);
      if (!fs.existsSync(folder)) return [`${name} is cropped for app/ui/src/components/${crop.component}, which isn't a folder.`];
      if (!image || !crop.box) return [];
      const relative = path.join(crop.component, 'screenshots', `${crop.name}.png`);
      const file = path.join(ComponentCrops.COMPONENTS, relative);
      const cut = ComponentCrops.cut(image, crop.box);
      if (fs.existsSync(file) && ComponentCrops.samePixels(Png.decode(fs.readFileSync(file)), cut)) return [];
      const result = path.join(ComponentCrops.RESULTS, relative);
      fs.mkdirSync(path.dirname(result), { recursive: true });
      fs.writeFileSync(result, Png.encode(cut));
      const shown = `app/ui/src/components/${relative.split(path.sep).join('/')}`;
      const now = fs.existsSync(file) ? `${shown} isn't cut as it is now from ${name}` : `There's no ${shown}, cut from ${name}`;
      return [`${now}. The new crop is in results/crops/${relative.split(path.sep).join('/')}.`];
    });
  }

  // Whether crops are cut on this system, so whether a test measures where they are.
  static cutHere() {
    return process.platform === ComponentCrops.SYSTEM;
  }

  // The part of image within box, with MARGIN around it, as far as the image reaches.
  static cut(image: Image, box: PageBox): Image {
    const left = Math.max(0, Math.floor(box.left) - ComponentCrops.MARGIN);
    const top = Math.max(0, Math.floor(box.top) - ComponentCrops.MARGIN);
    const right = Math.min(image.width, Math.ceil(box.left + box.width) + ComponentCrops.MARGIN);
    const bottom = Math.min(image.height, Math.ceil(box.top + box.height) + ComponentCrops.MARGIN);
    const width = Math.max(0, right - left);
    const height = Math.max(0, bottom - top);
    const pixels = Buffer.alloc(width * height * 4);
    // Each row of the crop is a part of a row of the image, from the one at its top down.
    const rows = new Pieces(pixels, width * 4);
    const imageRows = new Pieces(image.pixels.subarray(top * image.width * 4), image.width * 4);
    while (rows.hasNext()) rows.next().set(imageRows.next().subarray(left * 4, right * 4));
    return { width, height, pixels };
  }

  // Whether two images have the same size and pixels. Both are cut from the same file, so
  // they're the same exactly, or the crop has changed.
  private static samePixels(one: Image, other: Image) {
    return one.width === other.width && one.height === other.height && one.pixels.equals(other.pixels);
  }
}
