import { useEffect, useRef, useSyncExternalStore } from 'react';
import type { PreviewPage } from '@/lib/bridge';

// The page as it was last read, or undefined until it has been, and how many times it has
// been read.
type Reading = { page: PreviewPage | undefined; count: number };

// The page of a preview Claude made, as the main process reads it from its file (see
// PreviewPage), for the preview's card or view in the chat's side panel: one for each,
// made by usePreviewPageReader, which reads the page while it's shown, again each time
// Claude reports the preview anew, as it does once it has changed the page, and whenever
// Reload asks (read), and draws the card or view again as each reading comes.
export class PreviewPageReader {
  // What was read last, and the reading asked for last, whose answer alone is taken, as
  // an earlier one may come after it.
  private reading: Reading = { page: undefined, count: 0 };
  private asking: Promise<PreviewPage> | undefined;
  private readonly listeners = new Set<() => void>();

  // The reader of the card or view that calls it, made once for it, which reads the page
  // in file while shown, and again each time changedAt, when Claude last reported the
  // preview, changes.
  static usePreviewPageReader(file: string, changedAt: number, shown: boolean) {
    const made = useRef<PreviewPageReader | null>(null);
    made.current ??= new PreviewPageReader();
    const reader = made.current;
    useSyncExternalStore(reader.subscribe, reader.snapshot);

    useEffect(() => {
      if (shown) reader.read(file);
    }, [file, changedAt, shown]);

    return reader;
  }

  // The page as it was last read: its HTML, or why it can't be shown; or undefined until
  // it has been read.
  page() {
    return this.reading.page;
  }

  // How many times the page has been read, which a frame that draws it takes as its key,
  // so that each reading draws the page afresh, even of a file that hasn't changed.
  readings() {
    return this.reading.count;
  }

  // Asks the main process for the page in file. A reading that fails leaves what was read
  // before.
  read(file: string) {
    const asking = window.artifacts.previewPage(file);
    this.asking = asking;
    asking.then(
      (page) => {
        if (this.asking === asking) this.take(page);
      },
      () => {},
    );
  }

  private readonly subscribe = (listener: () => void) => {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  };

  private readonly snapshot = () => this.reading;

  // Takes in a reading of the page (page), and draws the card or view again.
  private take(page: PreviewPage) {
    this.reading = { page, count: this.reading.count + 1 };
    for (const listener of this.listeners) listener();
  }
}
