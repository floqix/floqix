import type { Tab, TaskCreator } from '@/lib/bridge';

// Says that a task was created by Claude, rather than by you, and in which session
// (createdBy), after the word Task over its name on its page: "Task created by Claude in
// Water the beds". The title opens that session's chat (session, onOpenSession), to see what
// the task came from. Once you've deleted the session, the note gives the title it had as the
// task was created, with nothing to open, and says so in the words of DeletedSessionNote.
//
// Its look: the label's 12px grey, in regular weight, on one line with it, with the title a
// link as the app's others are. A title too long for the line is truncated, and pointing at it
// shows it whole.
interface CreatedByNoteProps {
  createdBy: TaskCreator;
  session: Tab | undefined;
  onOpenSession: (id: number) => void;
}

export function CreatedByNote({ createdBy, session, onOpenSession }: CreatedByNoteProps) {
  function handleOpen() {
    if (session) onOpenSession(session.id);
  }

  return (
    <span className="flex min-w-0 gap-1 font-normal">
      <span className="shrink-0">created by Claude in</span>
      {session ? (
        <button
          type="button"
          title={session.title}
          onClick={handleOpen}
          className="min-w-0 cursor-pointer truncate rounded-sm text-link underline decoration-link-underline underline-offset-2 outline-none hover:text-link-hover hover:decoration-link-hover-underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          {session.title}
        </button>
      ) : (
        <>
          <span title={createdBy.title} className="min-w-0 truncate">
            {createdBy.title}
          </span>
          <span className="shrink-0">(session deleted)</span>
        </>
      )}
    </span>
  );
}
