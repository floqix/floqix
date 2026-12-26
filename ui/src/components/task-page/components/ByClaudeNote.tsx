import type { Tab, TaskAuthor } from '@/lib/bridge';

// Says that a task isn't in your words alone, as Claude created it, or changed what one of
// yours says (did), and in which session (author), after the word Task over its name on its
// page: "Task created by Claude in Water the beds". The title opens that session's chat
// (session, onOpenSession), to see what the words came from. Once you've deleted the session,
// the note gives the title it had then, with nothing to open, and says so in the words of
// DeletedSessionNote.
//
// Its look: the label's 12px grey, in regular weight, on one line with it, with the title a
// link as the app's others are. A title too long for the line is truncated, and pointing at it
// shows it whole.
interface ByClaudeNoteProps {
  did: 'created' | 'changed';
  author: TaskAuthor;
  session: Tab | undefined;
  onOpenSession: (id: number) => void;
}

export function ByClaudeNote({ did, author, session, onOpenSession }: ByClaudeNoteProps) {
  function handleOpen() {
    if (session) onOpenSession(session.id);
  }

  return (
    <span className="flex min-w-0 gap-1 font-normal">
      <span className="shrink-0">{`${did} by Claude in`}</span>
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
          <span title={author.title} className="min-w-0 truncate">
            {author.title}
          </span>
          <span className="shrink-0">(session deleted)</span>
        </>
      )}
    </span>
  );
}
