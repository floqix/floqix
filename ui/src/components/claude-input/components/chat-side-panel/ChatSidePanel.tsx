import { ResizablePanel } from '@/components/common/resizable-panel/ResizablePanel';
import type { Host, ReportedArtifact } from '@/lib/bridge';
import { ArtifactList } from './components/artifact-list/ArtifactList';
import { SidePanelToggle } from './components/SidePanelToggle';

// The panel's widths in px: 500 to start with, at least 340, at most 900, and never
// leaving the chat beside it under 560.
const DEFAULT_WIDTH = 500;
const MIN_WIDTH = 340;
const MAX_WIDTH = 900;
const ROOM_BESIDE = 560;

// Where its width is kept between runs, the same for every chat's panel.
const WIDTH_KEY = 'chat-side-panel-width';

// The chat's side panel, at its right, which lists what Claude made in the chat, its
// artifacts (artifacts; see ArtifactList), with where the chat works, its folder (cwd)
// and the host it runs on, if any (host), for what git says of its commits; and the
// button that opens and closes it (SidePanelToggle), in the chat's top right corner, 8px
// in. While open (open), the panel
// takes its room from the chat rather than covering it, so the chat's column stays where
// it is unless the panel reaches into it (see centre-column); it slides in from the right
// edge as it opens and back out as it closes, and its left edge resizes it (see
// ResizablePanel). A click on the button hands over to onToggle. The parent it sits in is
// a relative row, with the chat before it, that clips what slides past it.
//
// Its look: in the panel's colour, with a hairline at its left.
interface ChatSidePanelProps {
  open: boolean;
  artifacts: ReportedArtifact[];
  cwd: string | undefined;
  host?: Host;
  onToggle: () => void;
}

export function ChatSidePanel({ open, artifacts, cwd, host, onToggle }: ChatSidePanelProps) {
  return (
    <>
      <ResizablePanel
        edge="left"
        open={open}
        defaultWidth={DEFAULT_WIDTH}
        minWidth={MIN_WIDTH}
        maxWidth={MAX_WIDTH}
        roomBeside={ROOM_BESIDE}
        storageKey={WIDTH_KEY}
      >
        <aside aria-label="Side panel" className="h-full border-l border-border bg-background">
          <ArtifactList artifacts={artifacts} cwd={cwd} host={host} />
        </aside>
      </ResizablePanel>
      <div className="absolute top-2 right-2 z-30">
        <SidePanelToggle open={open} onToggle={onToggle} />
      </div>
    </>
  );
}
