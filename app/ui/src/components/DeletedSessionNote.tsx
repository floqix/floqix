import { MessageX } from '@mynaui/icons-react';

// Says that the session that worked on a task was deleted, where the button that opened it
// was: in the Session cell of the task's row (inCell; see TaskRow), and on the task's own
// page (see TaskPage). As the user picked from a design review, it's an icon and
// a word, and no button, as there's nothing left to open. The cell says only Deleted, as its
// column header says Session, and screen readers hear both words.
//
// Its look: a 14px chat bubble with an x, 6px before 12px text, both in grey, as nothing went
// wrong. In the cell, they line up with the indicator and the word in Open. The words that
// only screen readers get are placed in the note itself, so they don't lengthen the page.
interface DeletedSessionNoteProps {
  inCell?: boolean;
}

export function DeletedSessionNote({ inCell = false }: DeletedSessionNoteProps) {
  return (
    <span className={`relative flex h-7 w-fit items-center gap-1.5 text-small whitespace-nowrap text-muted-foreground ${inCell ? 'pl-2.5' : ''}`}>
      <MessageX size={14} aria-hidden="true" className="-mx-px shrink-0" />
      {inCell ? (
        <span>
          <span className="sr-only">Session </span>Deleted
        </span>
      ) : (
        'Session deleted'
      )}
    </span>
  );
}
