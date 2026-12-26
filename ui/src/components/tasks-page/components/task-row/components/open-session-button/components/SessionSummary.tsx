import { AgeWords } from '@/lib/ageWords';
import type { Tab } from '@/lib/bridge';
import { TimeAgo } from '@/lib/timeAgo';
import { SessionWords } from '@/lib/sessionWords';

// What the tooltip of the button that opens a task's session says (OpenSessionButton): what
// Claude is doing in the session, or where it is in line while it waits its turn (inLine),
// and under it, in grey, how long ago you sent the last message there (at, a Date.now()
// time). Both move on by themselves as the time passes (see TimeAgo).
interface SessionSummaryProps {
  session: Tab;
  inLine: string | undefined;
  at: number;
}

export function SessionSummary({ session, inLine, at }: SessionSummaryProps) {
  const age = TimeAgo.useAge(at);

  return (
    <>
      <span className="block">{inLine ?? SessionWords.withTime(session, age)}</span>
      <span className="block text-muted-foreground">Last message {AgeWords.inWords(age)}</span>
    </>
  );
}
