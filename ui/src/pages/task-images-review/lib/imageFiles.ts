import type { DemoImage } from './interfaces/DemoImage';
import { IdSource } from '@/lib/idSource';
import mainWindow from '../../../../../docs/images/main-window.png';
import permissionPrompt from '../../../../../docs/images/permission-prompt.png';

// The images a demo is given: read from the files you paste, drop or pick, and the two
// screenshots that a demo starts with or adds when you have none to hand.
export class ImageFiles {
  private static readonly TYPES = ['image/png', 'image/jpeg', 'image/gif', 'image/webp'];
  private static readonly ids = new IdSource();

  // What the file picker offers.
  static readonly ACCEPT = ImageFiles.TYPES.join(',');

  static accepts(file: File) {
    return ImageFiles.TYPES.includes(file.type);
  }

  static toImage(file: File): DemoImage {
    return { id: ImageFiles.ids.newId(), name: file.name, src: URL.createObjectURL(file) };
  }

  static windowSample(): DemoImage {
    return { id: ImageFiles.ids.newId(), name: 'main-window.png', src: mainWindow };
  }

  static promptSample(): DemoImage {
    return { id: ImageFiles.ids.newId(), name: 'permission-prompt.png', src: permissionPrompt };
  }

  // Why the files that aren't images Claude can see were left out, or '' when none were.
  static problem(files: File[]) {
    const names = files.filter((file) => !ImageFiles.accepts(file)).map((file) => file.name);
    return names.length > 0 ? `Couldn't add ${names.join(', ')}. Add a PNG, JPEG, GIF or WebP image.` : '';
  }
}
