import { TimeAgo } from '@/lib/timeAgo';

// How long ago you last sent a message somewhere (at, a Date.now() time), such as "2m ago", in
// 12px grey, or a dash where you never have.
interface LastActiveProps {
  at: number | undefined;
}

export function LastActive({ at }: LastActiveProps) {
  const age = TimeAgo.useAge(at ?? 0);
  if (at === undefined) return <span className="text-small text-passive">–</span>;
  return <span className="text-small whitespace-nowrap text-muted-foreground tabular-nums">{TimeAgo.inWords(age)}</span>;
}
