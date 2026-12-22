import { PageButtons } from '@/components/skills-page/pageButtons';

// The bar over the foot of option B's list once a server is removed, as Gmail offers Undo
// once a mail is deleted: what was removed (message), and Undo (onUndo), which brings it
// back. It goes by itself after 8 seconds (see DemoServerList.remove).
//
// Its look: a white popover with the faint edge of what floats and its shadow, 8px
// corners, 12px text, rising in over 150ms; Undo is the page's quiet button.
interface UndoBarProps {
  message: string;
  onUndo: () => void;
}

export function UndoBar({ message, onUndo }: UndoBarProps) {
  function handleUndo() {
    onUndo();
  }

  return (
    <div
      role="status"
      className="pointer-events-auto flex animate-in items-center gap-2 rounded-lg border border-border-overlay bg-popover py-1 pr-1 pl-3 text-small text-foreground shadow-popover duration-150 fade-in-0 slide-in-from-bottom-2"
    >
      <span className="min-w-0 truncate">{message}</span>
      <button type="button" onClick={handleUndo} className={PageButtons.QUIET_SM}>
        Undo
      </button>
    </div>
  );
}
