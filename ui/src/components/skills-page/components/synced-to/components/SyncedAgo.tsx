import { TimeAgo } from '@/lib/timeAgo';

// How long ago a skill was synced (at, a Date.now() time), such as "Synced 2h ago", kept up
// to date as the time passes.
interface SyncedAgoProps {
  at: number | undefined;
}

export function SyncedAgo({ at }: SyncedAgoProps) {
  const age = TimeAgo.useAge(at ?? 0);
  return <span>{at === undefined ? 'Synced' : `Synced ${TimeAgo.inWords(age)}`}</span>;
}
