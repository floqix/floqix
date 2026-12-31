import { AgeWords } from '@/lib/ageWords';
import { TimeAgo } from '@/lib/timeAgo';

// How long ago something was (at, a Date.now() time), in a cell of a table, such as when you
// last sent a message in a project, on the Projects page: "12m ago", which moves on by itself as
// the time passes (TimeAgo). Without a time, as for a project you've never sent one in, it's a
// dash.
//
// Its look: 12px grey, with digits of even width, and the dash in light grey.
interface AgeInWordsProps {
  at?: number;
}

export function AgeInWords({ at }: AgeInWordsProps) {
  const age = TimeAgo.useAge(at ?? 0);

  if (at === undefined) return <span className="block text-small text-passive">–</span>;

  return (
    <time dateTime={new Date(at).toISOString()} className="block text-small whitespace-nowrap text-muted-foreground tabular-nums">
      {AgeWords.inWords(age)}
    </time>
  );
}
