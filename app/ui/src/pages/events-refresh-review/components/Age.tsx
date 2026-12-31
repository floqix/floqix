import { AgeWords } from '@/lib/ageWords';
import { TimeAgo } from '@/lib/timeAgo';

// How long ago something was (at, a Date.now() time), within a line of text: "4m ago", which moves
// on by itself.
interface AgeProps {
  at: number;
}

export function Age({ at }: AgeProps) {
  const age = TimeAgo.useAge(at);
  return <time dateTime={new Date(at).toISOString()}>{AgeWords.inWords(age)}</time>;
}
