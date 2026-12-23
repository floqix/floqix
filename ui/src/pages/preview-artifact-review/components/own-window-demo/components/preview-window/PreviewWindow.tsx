import { useState, type PointerEvent } from 'react';
import { ArrowRight, X } from '@mynaui/icons-react';
import { IconButton } from '@/components/common/IconButton';
import type { DemoPreview } from '../../../../lib/interfaces/DemoPreview';
import type { DemoSession } from '../../../../lib/interfaces/DemoSession';
import { PreviewActions } from '../../../PreviewActions';
import { PreviewPage } from '../../../PreviewPage';
import { WindowDrag } from './lib/windowDrag';

// Where the first session's window opens in the demo, and how far each next one moves,
// in px.
const LEFT = 120;
const TOP = 24;
const STEP = 32;

// A preview (preview) in a window of its own, as the app would open one beside its own
// window: a title bar with the preview's title and the session that made it (session),
// as the taskbar would show them, and an ✕ that closes it (onClose); under it a strip
// that says which session made it, with Go to the chat (onGoToChat), and Reload and Open
// in browser (see PreviewActions); then the page (see PreviewPage). The title bar drags
// it about (see WindowDrag), and a press on either bar brings it in front of the others
// (onFront). It opens where its session's windows open, a little down and to the right
// for each session after the first (place), and sits over the others once in front
// (front).
//
// Its look: a window as the app draws its own, with the stronger hairline, 8px corners
// and the popover's shadow; the title bar 32px in the sidebar's grey, its title in 12px;
// the strip 36px over a hairline, in 12px grey with the session's name medium
// near-black. It fades in and grows from 96% over 150ms, and doesn't move under reduced
// motion.
interface PreviewWindowProps {
  session: DemoSession;
  preview: DemoPreview;
  place: number;
  front: boolean;
  onFront: () => void;
  onGoToChat: () => void;
  onClose: () => void;
}

export function PreviewWindow({ session, preview, place, front, onFront, onGoToChat, onClose }: PreviewWindowProps) {
  const [reload, setReload] = useState(0);
  const drag = WindowDrag.useWindowDrag();
  const moved = drag.offset();

  function handlePointerDown() {
    onFront();
  }

  function handleTitlePointerDown(event: PointerEvent<HTMLElement>) {
    drag.start(event);
  }

  function handleTitlePointerMove(event: PointerEvent<HTMLElement>) {
    drag.move(event);
  }

  function handleTitlePointerUp() {
    drag.end();
  }

  // A press on the ✕ closes the window rather than start a drag.
  function handleClosePointerDown(event: PointerEvent<HTMLButtonElement>) {
    event.stopPropagation();
  }

  function handleGoToChat() {
    onGoToChat();
  }

  function handleClose() {
    onClose();
  }

  function handleReload() {
    setReload((count) => count + 1);
  }

  return (
    <section
      aria-label={`${preview.title}, from ${session.title}`}
      onPointerDown={handlePointerDown}
      style={{ left: LEFT + place * STEP + moved.x, top: TOP + place * STEP + moved.y }}
      className={[
        'pointer-events-auto absolute flex h-[500px] w-[560px] animate-in flex-col overflow-hidden rounded-[8px] border border-border-strong bg-background shadow-popover fade-in-0 zoom-in-[0.96] duration-150 motion-reduce:animate-none',
        front ? 'z-20' : 'z-10',
      ].join(' ')}
    >
      <header
        onPointerDown={handleTitlePointerDown}
        onPointerMove={handleTitlePointerMove}
        onPointerUp={handleTitlePointerUp}
        onPointerCancel={handleTitlePointerUp}
        onLostPointerCapture={handleTitlePointerUp}
        className="flex h-8 shrink-0 cursor-default touch-none items-center gap-2 bg-sidebar pr-1 pl-3 select-none"
      >
        <p className="min-w-0 flex-1 truncate text-small text-foreground">
          {preview.title} — {session.title}
        </p>
        <IconButton label="Close the window" onPointerDown={handleClosePointerDown} onClick={handleClose}>
          <X size={14} aria-hidden="true" />
        </IconButton>
      </header>
      <div className="flex h-9 shrink-0 items-center gap-1 border-b border-border pr-1 pl-3">
        <p className="min-w-0 flex-1 truncate text-small text-muted-foreground">
          From <span className="font-medium text-foreground">{session.title}</span>
        </p>
        <button
          type="button"
          onClick={handleGoToChat}
          className="flex h-6 shrink-0 cursor-pointer items-center gap-1 rounded-md px-1.5 text-small text-muted-foreground outline-none hover:bg-interactive-hover hover:text-foreground"
        >
          Go to the chat
          <ArrowRight size={12} aria-hidden="true" />
        </button>
        <PreviewActions preview={preview} onReload={handleReload} />
      </div>
      <div className="min-h-0 flex-1">
        <PreviewPage preview={preview} reload={reload} />
      </div>
    </section>
  );
}
