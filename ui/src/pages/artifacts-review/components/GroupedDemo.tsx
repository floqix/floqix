import { useState } from 'react';
import { DIALOG_BUTTONS_SMALL } from '@/components/common/dialog/Dialog';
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

// Option B: what Claude made, by kind, the pull request first. It has a card of its own
// with everything about it: its title, number and state, its branches, how its checks
// stand, its commits and line counts, and buttons to open it on GitHub and copy its link.
// Under it, the commits, newest first, a line each, as git log lists them: the short hash,
// the title, the line counts and the time. A click on a commit opens it to show its files.
// What just arrived or changed lights up.
export function GroupedDemo() {
  const playback = Playback.usePlayback();
  const { snapshot, step, forward } = playback;
  const { commits, pullRequest } = snapshot;
  const newestFirst = commits.toReversed();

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
                {pullRequest ? (
                  <section className="flex flex-col gap-1.5 px-2 pb-5">
                    <h3 className="text-small font-medium text-muted-foreground">Pull request</h3>
                    <PullRequestCard
                      pullRequest={pullRequest}
                      glow={forward && snapshot.fresh.includes(SampleSession.PULL_REQUEST)}
                      step={step}
                    />
                  </section>
                ) : null}
                <section className="flex flex-col gap-1">
                  <h3 className="px-2 text-small font-medium text-muted-foreground">
                    Commits <span className="tabular-nums">{commits.length}</span>
                  </h3>
                  <ul className="flex flex-col">
                    {newestFirst.map((commit) => (
                      <li key={commit.sha}>
                        <CommitLine commit={commit} glow={forward && snapshot.fresh.includes(commit.sha)} step={step} />
                      </li>
                    ))}
                  </ul>
                </section>
              </PanelBody>
            )}
          </>
        }
      />
    </div>
  );
}

// The pull request's card (pullRequest): its icon in the colour of its state and its
// title, wrapping onto a second line rather than cut short; under them its number, state
// and when it was opened, its branches, how its checks stand, and how many commits it
// holds with their line counts; then Open on GitHub and Copy link, which only say what
// they'd do here. It lights up (glow) as it arrives and as it changes, again at each step
// (step) it does.
//
// Its look: a white card with the hairline and 10px corners, 12px in; a 16px icon, the
// title in 13px medium, the lines under it in 11px grey, and the app's small grey buttons.
interface PullRequestCardProps {
  pullRequest: DemoPullRequest;
  glow: boolean;
  step: number;
}

function PullRequestCard({ pullRequest, glow, step }: PullRequestCardProps) {
  const state = { open: 'Open', draft: 'Draft', merged: 'Merged', closed: 'Closed' }[pullRequest.state];

  function handleOpen() {}

  function handleCopy() {}

  return (
    <div className="relative flex flex-col gap-3 rounded-[10px] border border-border bg-card p-3">
      {glow ? <ArrivalGlow key={step} /> : null}
      <div className="flex items-start gap-2">
        <span className="mt-0.5">
          <PullRequestMark state={pullRequest.state} large />
        </span>
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <p className="line-clamp-2 text-control font-medium text-foreground">{pullRequest.title}</p>
          <p className="text-caption text-muted-foreground">
            <span className="tabular-nums">#{pullRequest.number}</span> · {state} ·{' '}
            <span className="tabular-nums">{pullRequest.mergedTime ? `merged at ${pullRequest.mergedTime}` : `opened at ${pullRequest.time}`}</span>
          </p>
          <p className="truncate font-mono text-caption text-muted-foreground">
            {pullRequest.branch} → {pullRequest.base}
          </p>
          <ChecksStatus checks={pullRequest.checks} compact />
          <p className="flex items-center gap-1.5 text-caption text-muted-foreground">
            {pullRequest.commits} commits
            <LineCounts additions={pullRequest.additions} deletions={pullRequest.deletions} />
          </p>
        </div>
      </div>
      <div className="flex gap-2 pl-6">
        <button type="button" onClick={handleOpen} className={DIALOG_BUTTONS_SMALL.secondary}>
          Open on GitHub
        </button>
        <button type="button" onClick={handleCopy} className={DIALOG_BUTTONS_SMALL.secondary}>
          Copy link
        </button>
      </div>
    </div>
  );
}

// A commit on a line of its own (commit), as git log lists one: its short hash, its title
// cut short to the line, its line counts and when Claude made it, with the row's buttons
// at its end. A click opens it to show the files it changed, and closes it again. It
// lights up (glow) when it has just arrived, again at each step (step) it does.
//
// Its look: a 32px row with 8px corners and the 4% tint while pointed at; the hash in the
// 11px mono font, grey, the title in 13px.
interface CommitLineProps {
  commit: DemoCommit;
  glow: boolean;
  step: number;
}

function CommitLine({ commit, glow, step }: CommitLineProps) {
  const [open, setOpen] = useState(false);

  function handleClick() {
    setOpen((now) => !now);
  }

  return (
    <div className="group/artifact relative flex flex-col rounded-lg has-[:focus-visible]:bg-interactive-hover [@media(hover:hover)_and_(pointer:fine)]:hover:bg-interactive-hover">
      {glow ? <ArrivalGlow key={step} /> : null}
      <div className="flex items-center">
        <button
          type="button"
          aria-expanded={open}
          onClick={handleClick}
          className="flex h-8 min-w-0 flex-1 cursor-pointer items-center gap-2.5 pl-2 text-left outline-none"
        >
          <span className="shrink-0 font-mono text-caption text-muted-foreground">{commit.sha}</span>
          <span className="min-w-0 flex-1 truncate text-control text-foreground">{commit.title}</span>
          <LineCounts additions={commit.additions} deletions={commit.deletions} />
          <span className="shrink-0 text-caption text-passive tabular-nums">{commit.time}</span>
        </button>
        <div className="pr-1 pl-1">
          <RowActions copyLabel="Copy hash" />
        </div>
      </div>
      {open ? (
        <div className="pr-3 pb-2 pl-[70px]">
          <CommitFiles files={commit.files} />
        </div>
      ) : null}
    </div>
  );
}
