import { Check } from '@mynaui/icons-react';

// What a page says once it has kept a change (saved), as nothing else on it does: a task's, at
// its top right, which keeps what you type with no button to press, and a project's, beside the
// Save of its settings (ProjectSettingsTab). A screen reader says it as it appears.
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
