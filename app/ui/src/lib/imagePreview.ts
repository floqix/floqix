import { useEffect, useState } from 'react';
import type { SentFile } from './interfaces/SentFile';

// The URL an image is shown from. An image attached in a chat has one of its own while the
// page is open (preview). One you added to a task is read from the app's copy of it, which
// lasts as long as the task (see TaskImageFiles in src/components/task-editor/lib/), so it
// shows on the task's page, and in the chat that starts on the task, whenever either opens.
export class ImagePreview {
  // The URL that shows image (its path, and its preview when it has one), for the component
  // that calls it: undefined while it's being read, and null when there's nothing to show,
  // as for an image from a chat of an earlier run of the app, which isn't kept.
  static useImagePreview({ path, preview }: Pick<SentFile, 'path' | 'preview'>): string | null | undefined {
    const [url, setUrl] = useState<string | null>();

    useEffect(() => {
      if (preview) return;
      let made: string | undefined;
      let left = false;
      void ImagePreview.read(path).then((bytes) => {
        if (left) return;
        made = bytes && URL.createObjectURL(new Blob([bytes]));
        setUrl(made ?? null);
      });
      return () => {
        left = true;
        if (made) URL.revokeObjectURL(made);
      };
    }, [path, preview]);

    return preview ?? url;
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
