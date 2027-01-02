import { DemoSession } from '@/pages/image-viewer-review/lib/demoSession';
import type { ChatImage } from '@/pages/image-viewer-review/lib/interfaces/ChatImage';
import { CloseButton } from './CloseButton';
import { DemoStage } from './demo-stage/DemoStage';
import { DemoWindow } from './demo-window/DemoWindow';
import { ZoomView } from './zoom-view/ZoomView';

// Clear of the name and the ✕ at the top, and of the bar at the bottom.
const PADDING = { top: 60, side: 16, bottom: 60 };

// The option where an image opens over the whole window, and zooms.
export function ViewerDemo() {
  const session = DemoSession.useDemoSession();
  const image = session.image();

  return (
    <DemoStage
      name="Option B"
      hint="Click the first thumbnail, then the dates that run into each other, in the Next watering column. Drag or scroll to move around. Then open Before in Claude's reply, zoom in with +, and go back and forth with the arrows in the bar to see what changed."
    >
      <DemoWindow session={session} over={image && <ImageViewer session={session} image={image} />} />
    </DemoStage>
  );
}

// An image (image) on the dimmed window, with its name and size at the top left, the ✕ at the top
// right and its bar at the foot, each on a white pill of its own.
interface ImageViewerProps {
  session: DemoSession;
  image: ChatImage;
}

function ImageViewer({ session, image }: ImageViewerProps) {
  return (
    <div className="absolute inset-0 z-40 animate-in bg-scrim backdrop-blur-[1px] duration-80 fade-in-0 motion-reduce:animate-none">
      <ZoomView session={session} image={image} padding={PADDING} modal>
        <div className="absolute top-3 left-3 flex h-8.5 max-w-[calc(100%-70px)] items-center gap-2 rounded-[10px] border border-border bg-popover px-3 text-small shadow-popover">
          <h2 title={image.name} className="min-w-0 truncate font-medium text-foreground">
            {image.name}
          </h2>
          <span className="shrink-0 text-muted-foreground tabular-nums">
            {image.width.toLocaleString('en-US')} × {image.height.toLocaleString('en-US')}
          </span>
        </div>
        <div className="absolute top-3 right-3 rounded-[10px] border border-border bg-popover shadow-popover">
          <CloseButton onClose={session.closeImage} />
        </div>
      </ZoomView>
    </div>
  );
}
