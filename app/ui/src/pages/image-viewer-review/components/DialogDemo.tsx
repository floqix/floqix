import { useEffect, useRef, type KeyboardEvent } from 'react';
import { DemoSession } from '@/pages/image-viewer-review/lib/demoSession';
import type { ChatImage } from '@/pages/image-viewer-review/lib/interfaces/ChatImage';
import { CloseButton } from './CloseButton';
import { DemoStage } from './demo-stage/DemoStage';
import { DemoWindow } from './demo-window/DemoWindow';

// How many times as tall as it's wide an image is to scroll rather than show whole.
const SCROLLS_OVER = 2.5;

// The option where an image opens in a dialog, as large as fits.
export function DialogDemo() {
  const session = DemoSession.useDemoSession();
  const image = session.image();

  return (
    <DemoStage
      name="Option A"
      hint="Click the first thumbnail and try to read the dates that run into each other, in the Next watering column. Then try the one beside it, taken on a phone."
    >
      <DemoWindow session={session} over={image && <DialogInPlace image={image} onClose={session.closeImage} />} />
    </DemoStage>
  );
}

// The app's ImageDialog, drawn in the demo's window rather than over the page: an image (image)
// under its name, whole, at its own size or as large as fits, or when it's very tall, as wide as
// fits, and it scrolls.
interface DialogInPlaceProps {
  image: ChatImage;
  onClose: () => void;
}

function DialogInPlace({ image, onClose }: DialogInPlaceProps) {
  const panelRef = useRef<HTMLDivElement>(null);
  const scrollerRef = useRef<HTMLDivElement>(null);
  const scrolls = image.height > image.width * SCROLLS_OVER;

  useEffect(() => {
    (scrolls ? scrollerRef : panelRef).current?.focus({ preventScroll: true });
  }, [scrolls]);

  function handleScrimClick() {
    onClose();
  }

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key !== 'Escape') return;
    event.preventDefault();
    onClose();
  }

  return (
    <div className="absolute inset-0 z-40">
      <div onClick={handleScrimClick} className="absolute inset-0 animate-in bg-scrim backdrop-blur-[1px] duration-80 fade-in-0 motion-reduce:animate-none" />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label={image.name}
        tabIndex={-1}
        onKeyDown={handleKeyDown}
        className="absolute top-1/2 left-1/2 flex max-h-[calc(100cqh-32px)] w-max max-w-[calc(100cqw-24px)] min-w-[min(560px,calc(100cqw-24px))] -translate-x-1/2 -translate-y-1/2 animate-in flex-col overflow-hidden rounded-[10px] border border-border-overlay bg-popover text-foreground shadow-popover outline-none duration-120 fade-in-0 zoom-in-95 motion-reduce:animate-none"
      >
        <div className="absolute top-3 right-3 z-10">
          <CloseButton onClose={onClose} />
        </div>
        <h2 title={image.name} className="shrink-0 truncate p-5 pr-12 text-body font-semibold contain-inline-size">
          {image.name}
        </h2>
        <div
          ref={scrollerRef}
          tabIndex={scrolls ? 0 : undefined}
          className={`min-h-0 px-5 pb-5 ${scrolls ? 'overflow-y-auto focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring [scrollbar-color:var(--color-scrollbar)_transparent] [scrollbar-gutter:stable] [scrollbar-width:thin]' : ''}`}
        >
          <img src={image.url} alt={image.name} className={`mx-auto block max-w-full rounded-md border border-border ${scrolls ? '' : 'max-h-[calc(100cqh-115px)]'}`} />
        </div>
      </div>
    </div>
  );
}
