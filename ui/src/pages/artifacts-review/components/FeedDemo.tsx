import { useState } from 'react';
import { Checkbox } from '@/components/common/Checkbox';
import { Playback } from '../lib/playback';
import { SampleSession } from '../lib/sampleSession';
import { CommitRow } from './CommitRow';
import { DemoChat } from './DemoChat';
import { DemoFrame } from './DemoFrame';
import { PanelBody } from './PanelBody';
import { PanelEmpty } from './PanelEmpty';
import { PanelHeader } from './PanelHeader';
import { PlaybackBar } from './PlaybackBar';
import { PullRequestRow } from './PullRequestRow';

// Option A: everything Claude made in one list, a row each, in the order it made them,
// the newest at the top, or at the bottom, as the chat reads, with the switch. A commit's
// row has its title, its short hash, when Claude made it and its line counts; a pull
// request's, its title, its number, its state and how its checks stand, its icon in the
// colour of its state. A click opens a row to show more: a commit's files, or the pull
// request's branches and commits. What just arrived or changed lights up.
export function FeedDemo() {
  const playback = Playback.usePlayback();
  const [newestFirst, setNewestFirst] = useState(true);
  const { snapshot, step, forward } = playback;
  const made = SampleSession.made(snapshot);
  const ordered = newestFirst ? made.toReversed() : made;

  function handleNewestFirst(checked: boolean | 'indeterminate') {
    setNewestFirst(checked === true);
  }

  return (
    <div className="flex flex-col gap-3">
      <PlaybackBar playback={playback}>
        <label className="flex cursor-pointer items-center gap-2 pr-2 text-small text-muted-foreground select-none">
          <Checkbox checked={newestFirst} onCheckedChange={handleNewestFirst} />
          Newest at the top
        </label>
      </PlaybackBar>
      <DemoFrame
        chat={<DemoChat lines={snapshot.chat} />}
        panel={
          <>
            <PanelHeader commits={snapshot.commits.length} pullRequests={snapshot.pullRequest ? 1 : 0} />
            {ordered.length === 0 ? (
              <PanelEmpty />
            ) : (
              <PanelBody>
                <ul className="flex flex-col gap-0.5">
                  {ordered.map((item) => (
                    <li key={item.id}>
                      {item.commit ? (
                        <CommitRow commit={item.commit} glow={forward && snapshot.fresh.includes(item.id)} step={step} />
                      ) : (
                        <PullRequestRow pullRequest={item.pullRequest} glow={forward && snapshot.fresh.includes(item.id)} step={step} />
                      )}
                    </li>
                  ))}
                </ul>
              </PanelBody>
            )}
          </>
        }
      />
    </div>
  );
}
