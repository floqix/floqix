import { useEffect, useState } from 'react';
import type { ImageUrl } from './interfaces/ImageUrl';
import type { SentFile } from './interfaces/SentFile';

// The URL an image is shown from. An image attached in a chat has one of its own while the
// page is open (preview). One you added to a task is read from the app's copy of it, which
// lasts as long as the task (see TaskImageFiles in src/components/task-editor/lib/), so it
// shows on the task's page, and in the chat that starts on the task, whenever either opens.
export class ImagePreview {
  // The URL that shows image (its path, and its preview when it has one), for the component
  // that calls it, which has none while it's being read, or when there's nothing to show it
  // from, which it says too (see ImageUrl). A URL made from what was read lasts until the
  // component leaves, or the image changes.
  static useImagePreview({ path, preview }: SentFile): ImageUrl {
    const [read, setRead] = useState<ImageUrl>({ missing: false });

    useEffect(() => {
      if (preview) return;
      const left = new AbortController();
      void ImagePreview.read(path).then((bytes) => {
        if (left.signal.aborted) return;
        if (!bytes) {
          setRead({ missing: true });
          return;
        }
        const url = URL.createObjectURL(new Blob([bytes]));
        left.signal.addEventListener('abort', () => URL.revokeObjectURL(url));
        setRead({ url, missing: false });
      });
      return () => left.abort();
    }, [path, preview]);

    return preview === undefined ? read : { url: preview, missing: false };
  }

  private static async read(path: string) {
    try {
      const { bytes } = await window.files.readTaskImage(path);
      // A copy, whose buffer is its own, as a Blob takes it.
      return bytes && new Uint8Array(bytes);
    } catch {
      return undefined;
    }
  }
}
