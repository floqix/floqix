import { useState, type createRef, type SyntheticEvent } from 'react';
import { Dialog } from '@/components/common/dialog/Dialog';

// How many times as tall as it's wide an image is to scroll rather than show whole: taller than
// any phone's screen, such as a screenshot of a whole web page, which would be too narrow to
// read.
const SCROLLS_OVER = 2.5;

// How an image shows until it has loaded and its size is known (see handleLoad).
const LOADING = { src: '', scrolls: false, width: 'auto' };

// An image, large (src, its URL), such as one in a chat or a task's, titled with its name, which
// is truncated to one line. It shows whole, at its own size or as large as fits in the window:
// 115px lower than it, for the 32px the dialog stays clear of its edges, the dialog's 2px of
// border, the title's 61px and the 20px under the image. One too tall for that (SCROLLS_OVER) is
// as wide as fits instead, and scrolls. As it closes, focus goes back to the image's thumbnail
// when that had keyboard focus, or else to returnFocusTo, or to the text box of the chat on
// screen (see Dialog).
interface ImageDialogProps {
  open: boolean;
  name: string;
  src: string;
  returnFocusTo?: ReturnType<typeof createRef<HTMLElement>>;
  onOpenChange: (open: boolean) => void;
}

export function ImageDialog({ open, name, src, returnFocusTo, onOpenChange }: ImageDialogProps) {
  // How the image that has loaded last shows, with its URL.
  const [loaded, setLoaded] = useState(LOADING);
  const { scrolls, width } = loaded.src === src ? loaded : LOADING;

  // An SVG can have a shape but no size of its own, and then fills the dialog, however narrow
  // that is: so only such an image is wider than its natural width, by more than rounding. It's
  // given the width at which it's as large as fits.
  function handleLoad(event: SyntheticEvent<HTMLImageElement>) {
    const { naturalWidth, naturalHeight, width: drawnWidth } = event.currentTarget;
    const scrolls = naturalHeight > naturalWidth * SCROLLS_OVER;
    const widest = scrolls ? '100vw' : `calc((100svh - 115px) * ${naturalWidth / naturalHeight})`;
    setLoaded({ src, scrolls, width: drawnWidth > naturalWidth + 1 ? widest : 'auto' });
  }

  const title = (
    <span title={name} className="block truncate">
      {name}
    </span>
  );

  return (
    <Dialog open={open} onOpenChange={onOpenChange} title={title} fitsContent returnFocusTo={returnFocusTo}>
      {/* While it scrolls, Tab reaches it, for the keys that scroll it. */}
      <div
        tabIndex={scrolls ? 0 : undefined}
        className={`min-h-0 px-5 pb-5 ${scrolls ? 'overflow-y-auto focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring [scrollbar-color:var(--color-scrollbar)_transparent] [scrollbar-gutter:stable] [scrollbar-width:thin]' : ''}`}
      >
        <img
          src={src}
          alt={name}
          onLoad={handleLoad}
          style={{ width }}
          className={`mx-auto block max-w-full rounded-md border border-border ${scrolls ? '' : 'max-h-[calc(100svh-115px)]'}`}
        />
      </div>
    </Dialog>
  );
}
