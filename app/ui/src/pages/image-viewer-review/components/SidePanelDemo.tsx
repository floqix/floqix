import { SidePanelCorner } from '@/components/claude-input/components/chat-side-panel/lib/sidePanelCorner';
import { DemoSession } from '@/pages/image-viewer-review/lib/demoSession';
import type { ChatImage } from '@/pages/image-viewer-review/lib/interfaces/ChatImage';
import { DemoStage } from './demo-stage/DemoStage';
import { DemoWindow } from './demo-window/DemoWindow';
import { ZoomView } from './zoom-view/ZoomView';

// Clear of the bar at the bottom.
const PADDING = { top: 16, side: 16, bottom: 60 };

// The option where an image opens beside the chat, in a tab of the side panel, and zooms.
export function SidePanelDemo() {
  const session = DemoSession.useDemoSession(true);
  const image = session.image();

  return (
    <DemoStage
      name="Option C"
      hint="Click the first thumbnail, then the dates that run into each other, in the Next watering column. The chat stays beside the image, so you can read it and type. If the image covers the chat instead, as it does in a narrow window, fill the page or make it wider."
    >
      <DemoWindow session={session} imageTab={image && <ImageTab session={session} image={image} />} />
    </DemoStage>
  );
}

// The side panel's tab for an image (image): its name over its size, as the other tabs have their
// titles, and under them the image with its bar.
interface ImageTabProps {
  session: DemoSession;
  image: ChatImage;
}

function ImageTab({ session, image }: ImageTabProps) {
  return (
    <div className="flex h-full flex-col">
      <header className={`flex shrink-0 flex-col border-b border-border pt-2.5 pb-3 pl-4 ${SidePanelCorner.CLEAR}`}>
        <h2 title={image.name} className="truncate text-subtitle text-foreground">
          {image.name}
        </h2>
        <p className="text-small text-muted-foreground tabular-nums">
          {image.width.toLocaleString('en-US')} × {image.height.toLocaleString('en-US')}
        </p>
      </header>
      <div className="relative min-h-0 flex-1">
        <ZoomView session={session} image={image} padding={PADDING} modal={false} />
      </div>
    </div>
  );
}
