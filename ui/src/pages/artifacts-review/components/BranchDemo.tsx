import { useState } from 'react';
import { GitBranch } from '@mynaui/icons-react';
import type { DemoCommit } from '../lib/interfaces/DemoCommit';
import type { DemoPullRequest } from '../lib/interfaces/DemoPullRequest';
import { Playback } from '../lib/playback';
import { SampleSession } from '../lib/sampleSession';
import { ArrivalGlow } from './ArrivalGlow';
import { ChecksStatus } from './ChecksStatus';
import { CommitFiles } from './CommitFiles';
import { DemoChat } from './DemoChat';
import { DemoFrame } from './DemoFrame';
import { LineCounts } from './LineCounts';
import { PanelBody } from './PanelBody';
import { PanelEmpty } from './PanelEmpty';
import { PanelHeader } from './PanelHeader';
import { PlaybackBar } from './PlaybackBar';
import { PullRequestMark } from './PullRequestMark';
import { RowActions } from './RowActions';

// The branch the sample session's commits are on, which heads them until the pull request
// does.
const BRANCH = 'fix-sign-in-redirect';

// Option C: the commits inside the pull request they went into, as GitHub's own page for
// a pull request lists its commits. The pull request heads a card, with its number, state
// and checks, and its commits hang under it on a line, the newest at the top, each a dot,
// filled once pushed and hollow until then. Before there's a pull request, the branch
// heads the card instead, saying there's none yet, and the pull request takes its place
// when Claude opens it. A click on a commit opens it to show its files. What just arrived
// or changed lights up.
export function BranchDemo() {
  const playback = Playback.usePlayback();
  const { snapshot, step, forward } = playback;
  const { commits, pullRequest } = snapshot;

  return (
    <div className="flex flex-col gap-3">
      <PlaybackBar playback={playback} />
      <DemoFrame
        chat={<DemoChat lines={snapshot.chat} />}
        panel={
          <>
            <PanelHeader commits={commits.length} pullRequests={pullRequest ? 1 : 0} />
            {commits.length === 0 ? (
              <PanelEmpty />
            ) : (
              <PanelBody>
                <div className="flex flex-col overflow-hidden rounded-[10px] border border-border bg-card">
                  {pullRequest ? (
                    <PullRequestHead
                      pullRequest={pullRequest}
                      glow={forward && snapshot.fresh.includes(SampleSession.PULL_REQUEST)}
                      step={step}
                    />
                  ) : (
                    <BranchHead commits={commits} />
                  )}
                  <ol className="relative flex flex-col border-t border-divider py-1.5">
                    {/* The line the commits' dots sit on, from the first dot to the last. */}
                    <span aria-hidden="true" className="absolute top-5 bottom-5 left-[19px] w-px bg-timeline-line" />
                    {commits.toReversed().map((commit) => (
                      <li key={commit.sha}>
                        <CommitOnLine commit={commit} glow={forward && snapshot.fresh.includes(commit.sha)} step={step} />
                      </li>
                    ))}
                  </ol>
                  <p className="truncate border-t border-divider px-3 py-2 font-mono text-caption text-muted-foreground">
                    {pullRequest?.state === 'merged' ? `Merged into ${pullRequest.base} at ${pullRequest.mergedTime}` : `${BRANCH} → main`}
                  </p>
                </div>
              </PanelBody>
            )}
          </>
        }
      />
    </div>
  );
}

// The head of the card while there's no pull request: the branch the commits are on
// (commits), how many there are, whether they're pushed, and that there's no pull request
// yet.
//
// Its look: a 14px grey branch icon, the branch's name in 13px mono, and an 11px grey line
// under it.
interface BranchHeadProps {
  commits: DemoCommit[];
}

function BranchHead({ commits }: BranchHeadProps) {
  const unpushed = commits.filter((commit) => !commit.pushed).length;
  return (
    <div className="flex items-start gap-2.5 px-3 py-2.5">
      <GitBranch size={14} aria-hidden="true" className="mt-[3px] shrink-0 text-muted-foreground" />
      <div className="flex min-w-0 flex-col">
        <p className="truncate font-mono text-control text-foreground">{BRANCH}</p>
        <p className="text-caption text-muted-foreground">
          {commits.length} {commits.length === 1 ? 'commit' : 'commits'}
          {unpushed > 0 ? ', not pushed' : ''} · No pull request yet
        </p>
      </div>
    </div>
  );
}

// The head of the card once there's a pull request (pullRequest): its icon in the colour
// of its state, its title, and its number, state and checks under it, with its buttons at
// the end. It lights up (glow) as it arrives and as it changes, again at each step (step)
// it does.
//
// Its look: a 14px icon, the title in 13px medium, wrapping onto a second line, and an
// 11px grey line under it.
interface PullRequestHeadProps {
  pullRequest: DemoPullRequest;
  glow: boolean;
  step: number;
}

function PullRequestHead({ pullRequest, glow, step }: PullRequestHeadProps) {
  const state = { open: 'Open', draft: 'Draft', merged: 'Merged', closed: 'Closed' }[pullRequest.state];
  return (
    <div className="group/artifact relative flex items-start gap-2.5 py-2.5 pr-1.5 pl-3">
      {glow ? <ArrivalGlow key={step} /> : null}
      <span className="mt-[3px]">
        <PullRequestMark state={pullRequest.state} />
      </span>
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <p className="line-clamp-2 text-control font-medium text-foreground">{pullRequest.title}</p>
        <p className="flex min-w-0 items-center gap-1.5 text-caption text-muted-foreground">
          <span className="shrink-0 tabular-nums">#{pullRequest.number}</span>
          <span aria-hidden="true">·</span>
          <span className="shrink-0">{state}</span>
          <span aria-hidden="true">·</span>
          <ChecksStatus checks={pullRequest.checks} compact />
        </p>
      </div>
      <RowActions copyLabel="Copy link" />
    </div>
  );
}

// A commit on the card's line (commit): its dot, filled once it's pushed and hollow until
// then, its short hash, its title cut short to the line and its line counts, with the
// row's buttons at its end. A click opens it to show the files it changed. It lights up
// (glow) when it has just arrived, again at each step (step) it does.
//
// Its look: a 32px row; a 7px dot in grey on the line, the hash in the 11px mono font in
// grey, and the title in 13px.
interface CommitOnLineProps {
  commit: DemoCommit;
  glow: boolean;
  step: number;
}

function CommitOnLine({ commit, glow, step }: CommitOnLineProps) {
  const [open, setOpen] = useState(false);

  function handleClick() {
    setOpen((now) => !now);
  }

  return (
    <div className="group/artifact relative flex flex-col has-[:focus-visible]:bg-interactive-hover [@media(hover:hover)_and_(pointer:fine)]:hover:bg-interactive-hover">
      {glow ? <ArrivalGlow key={step} /> : null}
      <div className="flex items-center">
        <button
          type="button"
          aria-expanded={open}
          onClick={handleClick}
          className="flex h-8 min-w-0 flex-1 cursor-pointer items-center gap-2.5 pl-4 text-left outline-none"
        >
          <span
            role="img"
            aria-label={commit.pushed ? 'Pushed' : 'Not pushed'}
            className={[
              'relative size-[7px] shrink-0 rounded-full border border-muted-foreground',
              commit.pushed ? 'bg-muted-foreground' : 'bg-card',
            ].join(' ')}
          />
          <span className="shrink-0 font-mono text-caption text-muted-foreground">{commit.sha}</span>
          <span className="min-w-0 flex-1 truncate text-control text-foreground">{commit.title}</span>
          <LineCounts additions={commit.additions} deletions={commit.deletions} />
        </button>
        <div className="pr-1.5 pl-1">
          <RowActions copyLabel="Copy hash" />
        </div>
      </div>
      {open ? (
        <div className="pr-3 pb-2 pl-[85px]">
          <CommitFiles files={commit.files} />
        </div>
      ) : null}
    </div>
  );
}
