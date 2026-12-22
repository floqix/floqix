import { useState } from 'react';
import type { ComponentType } from 'react';
import { GitCommit } from '@mynaui/icons-react';
import type { DemoCommit } from '../../lib/interfaces/DemoCommit';
import { Playback } from '../../lib/playback';
import { SampleSession } from '../../lib/sampleSession';
import { DemoChat } from './components/DemoChat';
import { DemoFrame } from './components/DemoFrame';
import { DemoPullRequestCard } from './components/DemoPullRequestCard';
import { LinkReadout } from './components/LinkReadout';
import { PlaybackBar } from './components/PlaybackBar';

// An option's list of the commits, under the pull request: it takes the commits, the
// newest first; where the demo is (playback), for what lights up; and what to tell when
// a click in it would open GitHub, with the address (onOpen).
type CommitList = ComponentType<{ commits: DemoCommit[]; playback: Playback; onOpen: (address: string) => void }>;

// A demo of one option: the sample session played in a chat with its side panel open,
// with the bar that steps through it above them (see PlaybackBar), and under them how to
// try the option (hint), or, once something in it was clicked that would open GitHub,
// the address it would open (see LinkReadout). The panel is the app's Artifacts, as it
// is today: its title over what Claude made, the pull request's card once Claude opens
// it, and then the option's own list of the commits (list). Before Claude has made
// anything, the panel says what will show there.
//
// Its look, as the app's (see ArtifactList): the title 15px semibold over a 12px grey
// line, 16px in; each part under a 12px medium grey caption, 20px apart, scrolling under
// the title. Before there's anything, a 20px light grey commit icon over 13px grey words,
// in the middle.
interface PanelDemoProps {
  list: CommitList;
  hint: string;
}

export function PanelDemo({ list: List, hint }: PanelDemoProps) {
  const playback = Playback.usePlayback();
  const [opened, setOpened] = useState<string>();
  const { chat, commits, pullRequest } = playback.snapshot();
  const made = [`${commits.length} ${commits.length === 1 ? 'commit' : 'commits'}`, pullRequest ? '1 pull request' : '']
    .filter(Boolean)
    .join(' · ');

  function handleOpen(address: string) {
    setOpened(address);
  }

  return (
    <div className="flex flex-col gap-3">
      <PlaybackBar playback={playback} />
      <DemoFrame
        chat={<DemoChat lines={chat} />}
        panel={
          <div className="flex h-full flex-col">
            <header className="flex shrink-0 flex-col pt-2.5 pr-12 pb-3 pl-4">
              <h2 className="text-subtitle text-foreground">Artifacts</h2>
              <p className="text-small text-muted-foreground">{commits.length > 0 ? made : 'Nothing yet'}</p>
            </header>
            {commits.length === 0 ? (
              <div className="flex min-h-0 flex-1 flex-col items-center justify-center gap-2 px-8 pb-16 text-center">
                <GitCommit size={20} aria-hidden="true" className="text-passive" />
                <p className="max-w-[300px] text-control text-muted-foreground">
                  The commits Claude makes and the pull requests it opens in this chat show here.
                </p>
              </div>
            ) : (
              <div className="flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto px-2 pb-4 [scrollbar-color:var(--color-scrollbar)_transparent] [scrollbar-width:thin]">
                {pullRequest ? (
                  <section className="flex flex-col gap-1.5 px-2">
                    <h3 className="text-small font-medium text-muted-foreground">Pull request</h3>
                    <DemoPullRequestCard
                      pullRequest={pullRequest}
                      glow={playback.isFresh(SampleSession.PULL_REQUEST)}
                      step={playback.stepShown()}
                      onOpen={handleOpen}
                    />
                  </section>
                ) : null}
                <List commits={commits.toReversed()} playback={playback} onOpen={handleOpen} />
              </div>
            )}
          </div>
        }
      />
      <LinkReadout hint={hint} opened={opened} />
    </div>
  );
}
