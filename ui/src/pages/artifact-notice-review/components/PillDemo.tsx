import { GitCommit, GitPullRequest } from '@mynaui/icons-react';
import { ArrivalGlow } from '@/components/claude-input/components/chat-side-panel/components/artifact-list/components/ArrivalGlow';
import type { ReportedArtifact } from '@/lib/bridge';
import { ArtifactWords } from '../lib/artifactWords';
import { DemoChat } from '../lib/demoChat';
import { StoryControls } from './StoryControls';
import { DemoWindow } from './demo-window/DemoWindow';

// Option C: a pill under the text box, beside the agents and commands pills, that says
// what Claude made in the chat and opens the side panel.
export function PillDemo() {
  const chat = DemoChat.useDemoChat();

  function handleOpen() {
    chat.togglePanel();
  }

  return (
    <div className="flex flex-col gap-3">
      <StoryControls chat={chat} hint="Watch the row under the text box as Claude commits, then click the pill." />
      <DemoWindow
        chat={chat}
        afterPills={
          <ArtifactsPill artifacts={chat.artifacts()} unseen={chat.unseen()} lights={chat.moment() === 'watch'} onOpen={handleOpen} />
        }
      />
    </div>
  );
}

// What Claude made in the chat (artifacts), once it has made anything, in a pill drawn as
// the agents pill is: 18px tall and fully round, 8px in at the sides, on the quiet grey
// that darkens as you point at it, in the chat's grey 11px text. In it, the newest pull
// request's icon in GitHub's green and its number, "#57", then how many commits, "·
// 2 commits", or with no pull request yet, the commit icon and "1 commit". While some
// arrived since you last had the side panel open (unseen), a 6px dot in the accent blue
// leads it, and as each arrives while you watch (lights), it lights up in the blue a new
// item in the side panel does (ArrivalGlow). Pointing at it says what's in it; a click
// opens the side panel (onOpen).
interface ArtifactsPillProps {
  artifacts: ReportedArtifact[];
  unseen: number;
  lights: boolean;
  onOpen: () => void;
}

function ArtifactsPill({ artifacts, unseen, lights, onOpen }: ArtifactsPillProps) {
  if (artifacts.length === 0) return null;
  const pullRequest = artifacts.filter((artifact) => artifact.kind === 'pull_request').at(-1);
  const commits = artifacts.filter((artifact) => artifact.kind === 'commit').length;
  const commitWords = `${commits} ${commits === 1 ? 'commit' : 'commits'}`;
  const title = `${ArtifactWords.count(artifacts)} · Click to open the side panel`;

  function handleClick() {
    onOpen();
  }

  return (
    <button
      type="button"
      aria-label={title}
      title={title}
      onClick={handleClick}
      className="relative ml-1 flex h-[18px] shrink-0 cursor-pointer items-center gap-1 rounded-full bg-secondary px-2 text-chat-muted outline-none select-none transition-colors duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] hover:bg-agents-pill-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none"
    >
      {lights ? <ArrivalGlow key={artifacts.length} /> : null}
      {unseen > 0 ? <span aria-hidden="true" className="size-1.5 shrink-0 rounded-full bg-accent-blue" /> : null}
      {pullRequest ? (
        <>
          <GitPullRequest size={11} stroke={2} aria-hidden="true" className="shrink-0 text-success" />
          <span className="text-caption whitespace-nowrap tabular-nums">{ArtifactWords.name(pullRequest)}</span>
          {commits > 0 ? <span className="text-caption whitespace-nowrap tabular-nums">· {commitWords}</span> : null}
        </>
      ) : (
        <>
          <GitCommit size={11} stroke={2} aria-hidden="true" className="shrink-0" />
          <span className="text-caption whitespace-nowrap tabular-nums">{commitWords}</span>
        </>
      )}
    </button>
  );
}
