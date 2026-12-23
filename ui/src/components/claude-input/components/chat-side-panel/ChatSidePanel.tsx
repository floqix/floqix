import { useState } from 'react';
import { ResizablePanel } from '@/components/common/resizable-panel/ResizablePanel';
import type { Host, ReportedArtifact } from '@/lib/bridge';
import { ArtifactList } from './components/artifact-list/ArtifactList';
import { SidePanelToggle } from './components/SidePanelToggle';

// How the panel is sized, in px (see PanelSizing): 500 to start with, at least 340, at
// most 900, and never leaving the chat beside it under 560, its width kept between runs
// under its storageKey, the same for every chat's panel.
const LIST = { defaultWidth: 500, minWidth: 340, maxWidth: 900, roomBeside: 560, storageKey: 'chat-side-panel-width' };

// And while it shows a preview, as wide as it can be, but no wider than 1600 and leaving
// the chat a column of 440 beside it, its width kept under a key of its own.
const PREVIEW = { defaultWidth: 1600, minWidth: 340, maxWidth: 1600, roomBeside: 440, storageKey: 'chat-side-panel-preview-width' };

// The chat's side panel, at its right, which lists what Claude made in the chat, its
// artifacts (artifacts; see ArtifactList), with where the chat works, its folder (cwd)
// and the host it runs on, if any (host), for what git says of its commits and for its
// previews' files; and the button that opens and closes it (SidePanelToggle), in the
// chat's top right corner, 8px in. While open (open), the panel takes its room from the
// chat rather than covering it, so the chat's column stays where it is unless the panel
// reaches into it (see centre-column); it slides in from the right edge as it opens and
// back out as it closes, and its left edge resizes it (see ResizablePanel). A click on
// the button hands over to onToggle. The parent it sits in is a relative row, with the
// chat before it, that clips what slides past it.
//
// A preview opens in the panel, in the list's place, as the user picked from a design
// review, and the panel widens for it, leaving the chat a column beside it, and slides
// back to its width as you go back to the list (see PREVIEW). Each chat's panel keeps its
// preview open while you're in another chat, though it draws pages only while the chat
// is the one shown (active) and the panel is open, as each is a page of its own to keep.
//
// Its look: in the panel's colour, with a hairline at its left.
interface ChatSidePanelProps {
  open: boolean;
  active: boolean;
  artifacts: ReportedArtifact[];
  cwd: string | undefined;
  host?: Host;
  onToggle: () => void;
}

export function ChatSidePanel({ open, active, artifacts, cwd, host, onToggle }: ChatSidePanelProps) {
  // The key of the preview open in the panel (see ChatArtifacts.keyOf), or undefined while
  // it shows the list.
  const [previewing, setPreviewing] = useState<string>();

  return (
    <>
      <ResizablePanel edge="left" open={open} {...(previewing ? PREVIEW : LIST)}>
        <aside aria-label="Side panel" className="h-full border-l border-border bg-background">
          <ArtifactList artifacts={artifacts} cwd={cwd} host={host} shown={open && active} previewing={previewing} onPreview={setPreviewing} />
        </aside>
      </ResizablePanel>
      <div className="absolute top-2 right-2 z-30">
        <SidePanelToggle open={open} onToggle={onToggle} />
      </div>
    </>
  );
}
