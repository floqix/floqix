// Adapted from the reference design's helpers for files attached to a message; see
// THIRD_PARTY_NOTICES.md. Modified from the original: only what tells an image from
// other files and labels a file by its type and size.

// What the chat tells of a file attached to a message: whether it's an image, and its
// type and size, for its label.
export class Attachments {
  // Files the chat draws as thumbnails: the kinds of image Claude can read.
  private static readonly IMAGE = /\.(?:png|jpe?g|gif|webp|bmp)$/i;

  static isImageFile(name: string) {
    return Attachments.IMAGE.test(name);
  }

  // A file's type as its name gives it, for a label that stays when the name is cut
  // short: "PNG", "PDF". Undefined for a name without one.
  static fileTypeLabel(name: string) {
    return /\.([A-Za-z0-9]{1,8})$/.exec(name)?.[1]?.toUpperCase();
  }

  // A file's size, short: "840 B", "12.3 KB", "4.1 MB".
  static formatFileSize(bytes: number) {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  }
}
