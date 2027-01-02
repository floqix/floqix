import { ChevronLeft, ChevronRight, Minus, Plus } from '@mynaui/icons-react';
import { IconButton } from '@/components/common/IconButton';
import type { ImageZoom } from '@/pages/image-viewer-review/components/zoom-view/lib/imageZoom';
import type { DemoSession } from '@/pages/image-viewer-review/lib/demoSession';

// The bar of an open image: which of the chat's images it is, between the arrows to the one before
// it and the one after, then how large it is, between − and +. A click on the percentage does what
// one on the image does. A button is disabled while it has nowhere to go.
//
// Its look: a white pill that floats, with the app's quiet icon buttons 2px apart, 12px words
// between them, and a hairline between its two halves and around it, so that it shows on a white
// image too.
interface ZoomBarProps {
  session: DemoSession;
  zoom: ImageZoom;
}

export function ZoomBar({ session, zoom }: ZoomBarProps) {
  const position = session.position();
  const count = session.images().length;

  function handlePercentClick() {
    zoom.toggle();
  }

  return (
    <div className="flex items-center gap-0.5 rounded-[10px] border border-border bg-popover p-1 text-small whitespace-nowrap text-muted-foreground tabular-nums shadow-popover">
      <IconButton label="Previous image" tooltip="Previous image" disabled={position === 0} onClick={session.showPrevious}>
        <ChevronLeft size={14} aria-hidden="true" />
      </IconButton>
      <span aria-live="polite" className="min-w-11 text-center">
        <span className="sr-only">{session.image()?.name}, </span>
        {position + 1} of {count}
      </span>
      <IconButton label="Next image" tooltip="Next image" disabled={position === count - 1} onClick={session.showNext}>
        <ChevronRight size={14} aria-hidden="true" />
      </IconButton>
      <span aria-hidden="true" className="mx-1 h-4 w-px bg-border" />
      <IconButton label="Zoom out" tooltip="Zoom out" disabled={zoom.isFitted()} onClick={zoom.zoomOut}>
        <Minus size={14} aria-hidden="true" />
      </IconButton>
      <button
        type="button"
        aria-label={`${zoom.percent()}, go to ${zoom.clickedPercent()}`}
        title={`Go to ${zoom.clickedPercent()}`}
        onClick={handlePercentClick}
        className="h-6 min-w-11 cursor-pointer rounded-md px-1 text-center outline-none hover:bg-interactive-hover hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring active:bg-interactive-active"
      >
        {zoom.percent()}
      </button>
      <IconButton label="Zoom in" tooltip="Zoom in" disabled={!zoom.canZoomIn()} onClick={zoom.zoomIn}>
        <Plus size={14} aria-hidden="true" />
      </IconButton>
    </div>
  );
}
