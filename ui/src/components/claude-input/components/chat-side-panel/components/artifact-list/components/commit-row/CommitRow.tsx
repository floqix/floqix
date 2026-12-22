import { CopyButton } from '@/components/common/copy-button/CopyButton';
import { ChatTime } from '@/components/claude-input/lib/chatTime';
import type { CommitArtifact } from '@/lib/bridge';
import { ArrivalGlow } from '../ArrivalGlow';

// How many characters of a hash the line shows, as git prints one cut short.
const SHORT_SHA = 7;

// A commit Claude made in the chat (commit, as it reported it, with when), on a line of
// its own, as git log lists one: its hash cut short, the first line of its message, cut
// short to the line, and when Claude made it, as the chat writes a time (see ChatTime).
// At its end, while you point at the line or reach the button with the keyboard, a button
// that copies the whole hash, as Claude gave it. It lights up as it arrives (arrived; see
// ArrivalGlow).
//
// Its look: a 32px line with 8px corners and the 4% tint while pointed at, as a sidebar
// row has; the hash in the 11px mono font in grey, the title in 13px, and the time in
// 11px light grey; the copy button the chat's quiet one, fading in over 150ms.
interface CommitRowProps {
  commit: CommitArtifact & { reportedAt: number };
  arrived: boolean;
}

export function CommitRow({ commit, arrived }: CommitRowProps) {
  return (
    <div className="group/commit relative flex h-8 items-center gap-2.5 rounded-lg pr-0.5 pl-2 has-[:focus-visible]:bg-interactive-hover [@media(hover:hover)_and_(pointer:fine)]:hover:bg-interactive-hover">
      {arrived ? <ArrivalGlow /> : null}
      <span className="shrink-0 font-mono text-caption text-muted-foreground">{commit.sha.slice(0, SHORT_SHA)}</span>
      <span className="min-w-0 flex-1 truncate text-control text-foreground">{commit.title}</span>
      <span className="shrink-0 text-caption text-passive tabular-nums">{ChatTime.format(commit.reportedAt)}</span>
      <span className="flex shrink-0 opacity-0 transition-opacity duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] group-hover/commit:opacity-100 focus-within:opacity-100 motion-reduce:transition-none">
        <CopyButton text={commit.sha} label="Copy hash" />
      </span>
    </div>
  );
}
