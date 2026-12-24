import { Check } from '@mynaui/icons-react';

// What a task's page says at its top right once it has kept a change (saved), as nothing
// else on it does: it keeps what you type, with no button to press. Once there it stays
// while the page is open, so it doesn't come and go as you type, and a screen reader says
// it once.
//
// Its look: "Saved" in 12px grey, 6px after a 14px green tick.
interface SavedNoteProps {
  saved: boolean;
}

export function SavedNote({ saved }: SavedNoteProps) {
  return (
    <p role="status" className="flex items-center gap-1.5 text-small text-muted-foreground">
      {saved && (
        <>
          <Check size={14} aria-hidden="true" className="shrink-0 text-success" />
          Saved
        </>
      )}
    </p>
  );
}
