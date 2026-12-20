import { useEffect, useRef, useState } from 'react';
import { GitCommit } from '@mynaui/icons-react';
import type { DemoCommit } from '../lib/interfaces/DemoCommit';
import type { DemoPullRequest } from '../lib/interfaces/DemoPullRequest';
import { Playback } from '../lib/playback';
import { SampleSession } from '../lib/sampleSession';
import { ArrivalGlow } from './ArrivalGlow';
import { CommitRow } from './CommitRow';
import { DemoChat } from './DemoChat';
import { DemoFrame } from './DemoFrame';
import { PanelBody } from './PanelBody';
import { PanelEmpty } from './PanelEmpty';
import { PanelHeader } from './PanelHeader';
import { PlaybackBar } from './PlaybackBar';
import { PullRequestMark } from './PullRequestMark';
import { PullRequestRow } from './PullRequestRow';

// What's picked: the name of what Claude made (id), whether it was picked by its card in
// the conversation or its row in the panel (from), and when (at), so picking it again
// shows it again.
type Picked = { id: string; from: 'chat' | 'panel'; at: number };

// Option E: a card in the conversation where Claude made each thing, under the step that
// made it, and the list in the panel, as in A, tied together. A click on a card picks its
// row in the panel, which scrolls to it and lights it up; a row's Show in chat scrolls the
// conversation to its card and lights that up. The card and the row stay picked until
// another is.
export function LinkedDemo() {
  const playback = Playback.usePlayback();
  const [picked, setPicked] = useState<Picked | null>(null);
  const { snapshot, step, forward } = playback;
  const newestFirst = SampleSession.made(snapshot).toReversed();

  // Picks what Claude made named id, from its card in the conversation or its row.
  function pick(id: string, from: Picked['from']) {
    setPicked({ id, from, at: Date.now() });
  }

  function renderArtifact(id: string) {
    const commit = snapshot.commits.find((each) => each.sha === id);
    const pullRequest = id === SampleSession.PULL_REQUEST ? snapshot.pullRequest : undefined;
    return (
      <ArtifactCard
        commit={commit}
        pullRequest={pullRequest}
        selected={picked?.id === id}
        revealAt={picked?.id === id && picked.from === 'panel' ? picked.at : undefined}
        onPick={() => pick(id, 'chat')}
      />
    );
  }

  return (
    <div className="flex flex-col gap-3">
      <PlaybackBar playback={playback} />
      <DemoFrame
        chat={<DemoChat lines={snapshot.chat} renderArtifact={renderArtifact} />}
        panel={
          <>
            <PanelHeader commits={snapshot.commits.length} pullRequests={snapshot.pullRequest ? 1 : 0} />
            {newestFirst.length === 0 ? (
              <PanelEmpty />
            ) : (
              <PanelBody>
                <ul className="flex flex-col gap-0.5">
                  {newestFirst.map((item) => {
                    const selected = picked?.id === item.id;
                    const revealAt = selected && picked.from === 'chat' ? picked.at : undefined;
                    const glow = forward && snapshot.fresh.includes(item.id);
                    return (
                      <li key={item.id}>
                        {item.commit ? (
                          <CommitRow
                            commit={item.commit}
                            glow={glow}
                            step={step}
                            selected={selected}
                            revealAt={revealAt}
                            onShowInChat={() => pick(item.id, 'panel')}
                          />
                        ) : (
                          <PullRequestRow
                            pullRequest={item.pullRequest}
                            glow={glow}
                            step={step}
                            selected={selected}
                            revealAt={revealAt}
                            onShowInChat={() => pick(item.id, 'panel')}
                          />
                        )}
                      </li>
                    );
                  })}
                </ul>
              </PanelBody>
            )}
          </>
        }
      />
    </div>
  );
}

// The card in the conversation for what a step made: a commit (commit), with its icon,
// short hash and title, or the pull request (pullRequest), with its icon in the colour of
// its state, its number, title and state. A click picks it (onPick). It shows picked
// (selected) while its row is, and scrolls into view and lights up each time its row asks
// (revealAt, when it last asked).
//
// Its look: a 32px white card with the hairline and 8px corners, as wide as its words, at
// most the conversation's width; the hash or number in grey, the title in 12px. Pointing
// at it tints it 4%, and picked, 7%.
interface ArtifactCardProps {
  commit?: DemoCommit;
  pullRequest?: DemoPullRequest;
  selected: boolean;
  revealAt?: number;
  onPick: () => void;
}

function ArtifactCard({ commit, pullRequest, selected, revealAt, onPick }: ArtifactCardProps) {
  const card = useRef<HTMLButtonElement>(null);
  const state = pullRequest ? { open: 'Open', draft: 'Draft', merged: 'Merged', closed: 'Closed' }[pullRequest.state] : '';

  useEffect(() => {
    if (revealAt) card.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }, [revealAt]);

  function handleClick() {
    onPick();
  }

  return (
    <button
      ref={card}
      type="button"
      onClick={handleClick}
      className={[
        'relative flex h-8 max-w-full cursor-pointer items-center gap-2 rounded-lg border border-border px-2.5 text-left outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring',
        selected ? 'bg-interactive-active' : 'bg-card hover:bg-interactive-hover',
      ].join(' ')}
    >
      {revealAt ? <ArrivalGlow key={revealAt} /> : null}
      {pullRequest ? (
        <>
          <PullRequestMark state={pullRequest.state} />
          <span className="shrink-0 text-caption text-chat-muted tabular-nums">#{pullRequest.number}</span>
          <span className="min-w-0 truncate text-small text-foreground">{pullRequest.title}</span>
          <span className="shrink-0 text-caption text-chat-muted">· {state}</span>
        </>
      ) : commit ? (
        <>
          <GitCommit size={14} aria-hidden="true" className="shrink-0 text-chat-muted" />
          <span className="shrink-0 font-mono text-caption text-chat-muted">{commit.sha}</span>
          <span className="min-w-0 truncate text-small text-foreground">{commit.title}</span>
        </>
      ) : null}
    </button>
  );
}
