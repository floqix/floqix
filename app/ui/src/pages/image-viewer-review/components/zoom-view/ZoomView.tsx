import type { KeyboardEvent, MouseEvent, ReactNode } from 'react';
import type { DemoSession } from '@/pages/image-viewer-review/lib/demoSession';
import type { ChatImage } from '@/pages/image-viewer-review/lib/interfaces/ChatImage';
import type { Padding } from '@/pages/image-viewer-review/lib/interfaces/Padding';
import { ZoomBar } from './components/ZoomBar';
import { ImageDrag } from './lib/imageDrag';
import { ImageZoom } from './lib/imageZoom';
import { ViewFocus } from './lib/viewFocus';

// How far an arrow key scrolls, in px.
const ARROW_PX = 80;

// An image (image), large, that you can look at closely, with a bar over its foot that goes to the
// chat's other images and zooms (see ZoomBar). It fills what it's in, and padding is what stays
// clear around the image while it fits. children float over it, such as its name.
//
// A click on the image goes to its own size at that point, and the next one back. Dragging it or
// scrolling moves it, and the wheel zooms with Ctrl held, as does a pinch on a trackpad. While the
// focus is in it, + and − zoom, 0 has it fit again, the arrow keys go to the image before or after
// it, or scroll it once it's wider than its box, and Escape closes it.
//
// Over the chat (modal), it's a dialog, and a click beside the image closes it. There the image
// has a shadow, and the scrollbars a light track, as their thumbs would hardly show on the dimmed
// window. Elsewhere the image has a hairline around it. That and the shadow are outside the image,
// so that at 100% it's drawn pixel for pixel.
interface ZoomViewProps {
  session: DemoSession;
  image: ChatImage;
  padding: Padding;
  modal: boolean;
  children?: ReactNode;
}

export function ZoomView({ session, image, padding, modal, children }: ZoomViewProps) {
  const zoom = ImageZoom.useImageZoom(image, padding);
  const drag = ImageDrag.useImageDrag();
  const focus = ViewFocus.useViewFocus(session.viewRef);

  function handleClick(event: MouseEvent<HTMLDivElement>) {
    // The second click of a double one would take back what the first did.
    if (drag.wasDrag() || event.detail > 1) return;
    if (event.target instanceof HTMLImageElement) zoom.toggle({ x: event.clientX, y: event.clientY });
    else if (modal) session.closeImage();
  }

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    const sideways = zoom.isWiderThanBox();
    const act = new Map([
      ['Escape', session.closeImage],
      ['+', zoom.zoomIn],
      ['=', zoom.zoomIn],
      ['-', zoom.zoomOut],
      ['0', zoom.fitAgain],
      ['ArrowLeft', () => (sideways ? zoom.scrollBy(-ARROW_PX, 0) : session.showPrevious())],
      ['ArrowRight', () => (sideways ? zoom.scrollBy(ARROW_PX, 0) : session.showNext())],
      ['ArrowUp', () => zoom.scrollBy(0, -ARROW_PX)],
      ['ArrowDown', () => zoom.scrollBy(0, ARROW_PX)],
    ]).get(event.key);
    if (!act) return;
    event.preventDefault();
    act();
  }

  return (
    <div
      ref={session.viewRef}
      role={modal ? 'dialog' : 'group'}
      aria-modal={modal ? true : undefined}
      aria-label={`Image, ${image.name}`}
      tabIndex={-1}
      onKeyDown={handleKeyDown}
      onFocus={focus.enter}
      onBlur={focus.leave}
      className="absolute inset-0 outline-none"
    >
      <div
        ref={zoom.boxRef}
        onClick={handleClick}
        onPointerDown={drag.press}
        onPointerMove={drag.move}
        onPointerUp={drag.release}
        onPointerCancel={drag.release}
        className={[
          'absolute inset-0 overflow-auto overscroll-contain outline-none select-none focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring [scrollbar-gutter:stable_both-edges] [scrollbar-width:thin]',
          modal ? '[scrollbar-color:var(--color-scrollbar)_var(--color-background)]' : '[scrollbar-color:var(--color-scrollbar)_transparent]',
        ].join(' ')}
      >
        <div className="flex min-h-full w-max min-w-full" style={{ padding: `${padding.top}px ${padding.side}px ${padding.bottom}px` }}>
          <img
            src={image.url}
            alt={image.name}
            draggable={false}
            style={zoom.size()}
            className={[
              'm-auto block max-w-none shrink-0 rounded-sm bg-card',
              modal ? 'shadow-popover' : 'outline-1 outline-border',
              zoom.isFitted() ? 'cursor-zoom-in' : 'cursor-zoom-out active:cursor-grabbing',
            ].join(' ')}
          />
        </div>
      </div>
      {children}
      <div className="absolute bottom-3 left-1/2 -translate-x-1/2">
        <ZoomBar session={session} zoom={zoom} />
      </div>
    </div>
  );
}
