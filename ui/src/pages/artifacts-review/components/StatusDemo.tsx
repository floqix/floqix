import { GitBranch } from '@mynaui/icons-react';
import { DIALOG_BUTTONS_SMALL } from '@/components/common/dialog/Dialog';
import type { DemoCommit } from '../lib/interfaces/DemoCommit';
import type { DemoEvent } from '../lib/interfaces/DemoEvent';
import type { DemoPullRequest } from '../lib/interfaces/DemoPullRequest';
import { Playback } from '../lib/playback';
import { SampleSession } from '../lib/sampleSession';
import { ArrivalGlow } from './ArrivalGlow';
import { ChecksStatus } from './ChecksStatus';
import { DemoChat } from './DemoChat';
import { DemoFrame } from './DemoFrame';
import { LineCounts } from './LineCounts';
import { PanelBody } from './PanelBody';
import { PanelEmpty } from './PanelEmpty';
import { PanelHeader } from './PanelHeader';
import { PlaybackBar } from './PlaybackBar';
import { PullRequestMark } from './PullRequestMark';

// The colour of each kind of event's dot: grey for a commit or a push, green for the pull
// request opened and its checks passing, red for a check failing, purple for the merge.
const DOTS: Record<DemoEvent['kind'], string> = {
  commit: 'bg-status-quiet',
  push: 'bg-status-quiet',
  opened: 'bg-success',
  failed: 'bg-destructive',
  passed: 'bg-success',
  merged: 'bg-merged',
};

// Option D: where things stand at the top, then how they got there. A card says what
// matters now: once there's a pull request, its state, title, branches, checks and line
// counts, with buttons to open it on GitHub and copy its link; before that, the branch,
// its commits, whether they're pushed, and that there's no pull request yet. Under it, the
// history of what Claude made and what happened to it, the newest at the top: each
// commit, push, check and merge on a timeline, with its time. What just changed lights up.
export function StatusDemo() {
  const playback = Playback.usePlayback();
  const { snapshot, step, forward } = playback;
  const { commits, pullRequest, events } = snapshot;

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
                <div className="px-2 pb-5">
                  {pullRequest ? (
                    <PullRequestStatus
                      pullRequest={pullRequest}
                      glow={forward && snapshot.fresh.includes(SampleSession.PULL_REQUEST)}
                      step={step}
                    />
                  ) : (
                    <BranchStatus commits={commits} glow={forward} step={step} />
                  )}
                </div>
                <section className="flex flex-col gap-1.5 px-2">
                  <h3 className="text-small font-medium text-muted-foreground">History</h3>
                  <ol className="relative flex flex-col">
                    {/* The timeline's line, from the first dot to the last. */}
                    <span aria-hidden="true" className="absolute top-2.5 bottom-2.5 left-[3px] w-px bg-timeline-line" />
                    {events.toReversed().map((event) => (
                      <li key={event.id} className="relative flex items-start gap-3 rounded-md py-1">
                        {forward && snapshot.fresh.includes(event.id) ? <ArrivalGlow key={step} /> : null}
                        <span aria-hidden="true" className={`relative mt-[5px] size-[7px] shrink-0 rounded-full ${DOTS[event.kind]}`} />
                        <span className="w-9 shrink-0 text-caption text-passive tabular-nums">{event.time}</span>
                        <span className="min-w-0 flex-1 text-small text-foreground">
                          {event.sha ? <span className="mr-1.5 font-mono text-caption text-muted-foreground">{event.sha}</span> : null}
                          {event.text}
                        </span>
                      </li>
                    ))}
                  </ol>
                </section>
              </PanelBody>
            )}
          </>
        }
      />
    </div>
  );
}

// The card before there's a pull request: the branch the commits are on, how many there
// are and their line counts, whether they're pushed, and that there's no pull request
// yet. It lights up (glow) at each step (step) it changes.
//
// Its look: a white card with the hairline and 10px corners, 14px in; a 16px grey branch
// icon, the branch in 13px mono medium, and the lines under it in 12px grey.
interface BranchStatusProps {
  commits: DemoCommit[];
  glow: boolean;
  step: number;
}

function BranchStatus({ commits, glow, step }: BranchStatusProps) {
  const unpushed = commits.filter((commit) => !commit.pushed).length;
  const additions = commits.reduce((sum, commit) => sum + commit.additions, 0);
  const deletions = commits.reduce((sum, commit) => sum + commit.deletions, 0);
  return (
    <div className="relative flex items-start gap-2.5 rounded-[10px] border border-border bg-card p-3.5">
      {glow ? <ArrivalGlow key={step} /> : null}
      <GitBranch size={16} aria-hidden="true" className="mt-0.5 shrink-0 text-muted-foreground" />
      <div className="flex min-w-0 flex-col gap-1">
        <p className="truncate font-mono text-control font-medium text-foreground">fix-sign-in-redirect</p>
        <p className="flex items-center gap-1.5 text-small text-muted-foreground">
          {commits.length} {commits.length === 1 ? 'commit' : 'commits'}
          <LineCounts additions={additions} deletions={deletions} />
          {unpushed > 0 ? <span>· not pushed yet</span> : null}
        </p>
        <p className="text-small text-muted-foreground">No pull request yet</p>
      </div>
    </div>
  );
}

// The card once there's a pull request (pullRequest): its state and number beside its
// icon, in the colour of its state, its title, its branches, how its checks stand, its
// commits and line counts, and Open on GitHub and Copy link, which only say what they'd do
// here. It lights up (glow) as it arrives and as it changes, again at each step (step) it
// does.
//
// Its look: a white card with the hairline and 10px corners, 14px in; a 16px icon, the
// state in 12px medium, the title in 14px semibold, and the lines under it in 12px grey,
// then the app's small grey buttons.
interface PullRequestStatusProps {
  pullRequest: DemoPullRequest;
  glow: boolean;
  step: number;
}

function PullRequestStatus({ pullRequest, glow, step }: PullRequestStatusProps) {
  const state = { open: 'Open', draft: 'Draft', merged: 'Merged', closed: 'Closed' }[pullRequest.state];

  function handleOpen() {}

  function handleCopy() {}

  return (
    <div className="relative flex flex-col gap-3 rounded-[10px] border border-border bg-card p-3.5">
      {glow ? <ArrivalGlow key={step} /> : null}
      <div className="flex flex-col gap-1">
        <p className="flex items-center gap-1.5 text-small font-medium text-foreground">
          <PullRequestMark state={pullRequest.state} large />
          {state}
          <span className="font-normal text-muted-foreground tabular-nums">
            · #{pullRequest.number}
            {pullRequest.mergedTime ? ` · merged at ${pullRequest.mergedTime}` : ''}
          </span>
        </p>
        <p className="text-title text-foreground">{pullRequest.title}</p>
        <p className="truncate font-mono text-caption text-muted-foreground">
          {pullRequest.branch} → {pullRequest.base}
        </p>
      </div>
      <div className="flex flex-col gap-1">
        <ChecksStatus checks={pullRequest.checks} />
        <p className="flex items-center gap-1.5 text-small text-muted-foreground">
          {pullRequest.commits} commits
          <LineCounts additions={pullRequest.additions} deletions={pullRequest.deletions} />
        </p>
      </div>
      <div className="flex gap-2">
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
