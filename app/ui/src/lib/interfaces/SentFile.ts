// A file attached to a message, as the message carries it: its name, its size in bytes,
// its path on disk, and for an image, its thumbnail (preview, an object URL), which lasts
// only as long as the page and so isn't saved (see SessionStore.saveChat).
export interface SentFile {
  name: string;
  size: number;
  path: string;
  preview?: string;
}
