import { AgeWords } from '@/lib/ageWords';
import { TimeAgo } from '@/lib/timeAgo';

// How long ago you last sent a message in a project (at, a Date.now() time), in its row on the
// Projects page, such as "12m ago", which moves on by itself as the time passes (TimeAgo), in
// 12px grey digits of even width; or a dash where you never have.
interface LastActiveProps {
  at: number | undefined;
}

export function LastActive({ at }: LastActiveProps) {
  const age = TimeAgo.useAge(at ?? 0);

  if (at === undefined) return <span className="block text-small text-passive">–</span>;

  return (
    <time dateTime={new Date(at).toISOString()} className="block text-small whitespace-nowrap text-muted-foreground tabular-nums">
      {AgeWords.inWords(age)}
    </time>
  );
}
