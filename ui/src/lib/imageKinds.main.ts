// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: the kinds of image Claude can see, which a message carries inside it (see
// Attachments in claude-input's lib/attachments/) and a task has (see TaskImageFiles in
// task-editor's lib/).

// A kind of image: its type, the extension its file is saved with, and whether a file's
// first bytes (head, as latin1 text) start a file of the kind, as its name may not say.
type ImageKind = { type: string; ext: string; starts: (head: string) => boolean };

export class ImageKinds {
  // How many of a file's first bytes tell its kind.
  static readonly HEAD_BYTES = 12;

  // A screenshot comes from the clipboard as a PNG.
  private static readonly KINDS: ImageKind[] = [
    { type: 'image/png', ext: '.png', starts: (head) => head.startsWith('\x89PNG\r\n\x1a\n') },
    { type: 'image/jpeg', ext: '.jpg', starts: (head) => head.startsWith('\xff\xd8\xff') },
    { type: 'image/gif', ext: '.gif', starts: (head) => head.startsWith('GIF87a') || head.startsWith('GIF89a') },
    { type: 'image/webp', ext: '.webp', starts: (head) => head.startsWith('RIFF') && head.slice(8, 12) === 'WEBP' },
  ];

  // The kind whose type is type, such as image/png, or undefined for any other.
  static ofType(type: string) {
    return ImageKinds.KINDS.find((kind) => kind.type === type);
  }

  // The kind of image that a file starting with bytes holds, or undefined for any other
  // file.
  static ofBytes(bytes: Uint8Array) {
    const head = Buffer.from(bytes.subarray(0, ImageKinds.HEAD_BYTES)).toString('latin1');
    return ImageKinds.KINDS.find((kind) => kind.starts(head));
  }
}
