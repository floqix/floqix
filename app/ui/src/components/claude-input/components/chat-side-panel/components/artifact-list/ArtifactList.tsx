import { useState } from 'react';
import { GitCommit } from '@mynaui/icons-react';
import { SidePanelCorner } from '@/components/claude-input/components/chat-side-panel/lib/sidePanelCorner';
import { ArtifactKinds } from '@/lib/artifactKinds';
import { ChatArtifacts } from '@/components/claude-input/lib/chatArtifacts';
import { ChatTime } from '@/components/claude-input/lib/chatTime';
import type { CommitArtifact, Host, ReportedArtifact } from '@/lib/bridge';
import { CommitRow } from './components/commit-row/CommitRow';
import { CommitView } from './components/commit-view/CommitView';
import { PreviewCard } from './components/PreviewCard';
import { PreviewView } from './components/PreviewView';
import { PullRequestCard } from './components/PullRequestCard';
import { ArtifactDays } from './lib/artifactDays';
import { ArtifactViewFocus } from './lib/artifactViewFocus';
import { CommitPageFinder } from './lib/commitPageFinder';
import { NewArrivals } from './lib/newArrivals';

// count things of a kind (noun), as "1 commit" or "3 commits", or nothing for none.
function counted(count: number, noun: string) {
  if (count === 0) return '';
  return `${count} ${noun}${count === 1 ? '' : 's'}`;
}

// The side panel's Artifacts tab: what Claude made in the chat and reported, its
// artifacts (artifacts, the first report first; see ChatArtifacts), by when Claude made
// each, the newest at the top, under a heading for each day (see ArtifactDays), as the
// user picked from a design review: a preview, a page Claude made for you to look at, on
// a card with a thumbnail of its page (see PreviewCard), a pull request on a card (see
// PullRequestCard), and a commit on a line, as git log lists them (see CommitRow). Over
// them, the panel's title, Artifacts, with how many of each there are; and before there
// are any, what will show here. What arrives while the chat is open lights up, and what it
// opened with doesn't (see NewArrivals).
//
// A click on a commit's line opens the commit's own view in the list's place, as the user
// picked from a design review (see CommitView), whose arrows step to the newer and older
// commits, and whose back arrow goes back to the list, as it was left, with the focus on
// the commit's line (see ArtifactViewFocus). Open on a preview's card opens its page the
// same way (see PreviewView), as the user picked from another; which preview is open
// (previewing, its key; see ChatArtifacts.keyOf) is the panel's to know, as it widens for
// one, so opening one and going back go to onPreview. A preview's page shows only while
// the panel does (shown), as each is a page of its own to keep.
//
// What git says of a commit, such as whether it's pushed and its whole message, it's
// asked in the commit's repository: the folder Claude gave with it, when it gave one, else
// the chat's (cwd), or where the app started, for a chat in no project. Whether it's
// pushed, its line and its view share (see CommitPageFinder), so what git said as you
// pointed at the line is there as the view opens. A chat on a host (host) is on a machine
// whose git the app can't reach yet, though it can read its previews' pages.
//
// Its look: the title as a side panel's (see SidePanel), 15px semibold over a 12px grey
// line, 16px in and clear of the panel's tabs and button in its top right corner (see
// SidePanelCorner); each day under a 12px medium grey caption, as a side panel's sections
// have, which stays at the top while its day scrolls by, the days 16px apart; the list
// scrolling on its own under the title, with a thin scrollbar. Before there's anything, a
// 20px light grey commit icon over 13px grey words, in the middle. While a commit's or a
// preview's view is open, the list stays where it is under it, unseen.
interface ArtifactListProps {
  artifacts: ReportedArtifact[];
  cwd: string | undefined;
  host?: Host;
  shown: boolean;
  previewing: string | undefined;
  onPreview: (key?: string) => void;
}

export function ArtifactList({ artifacts, cwd, host, shown, previewing, onPreview }: ArtifactListProps) {
  const arrivals = NewArrivals.useNewArrivals(artifacts.map((artifact) => ChatArtifacts.keyOf(artifact)));
  const focus = ArtifactViewFocus.useArtifactViewFocus();
  const finder = CommitPageFinder.useCommitPageFinder(window.artifacts.commitPage);
  // The key of the commit whose own view is open (see ChatArtifacts.keyOf), or undefined
  // while the list shows.
  const [shownKey, setShownKey] = useState<string>();
  const previews = artifacts.filter(ArtifactKinds.isPreview);
  const pullRequests = artifacts.filter(ArtifactKinds.isPullRequest);
  const commits = ArtifactDays.newestFirst(artifacts.filter(ArtifactKinds.isCommit));
  const made = [counted(previews.length, 'preview'), counted(commits.length, 'commit'), counted(pullRequests.length, 'pull request')]
    .filter(Boolean)
    .join(' · ');
  const shownAt = commits.findIndex((commit) => ChatArtifacts.keyOf(commit) === shownKey);
  const shownCommit = commits[shownAt];
  const newer = shownAt > 0 ? commits[shownAt - 1] : undefined;
  const older = shownAt >= 0 ? commits[shownAt + 1] : undefined;
  const shownPreview = previews.find((preview) => ChatArtifacts.keyOf(preview) === previewing);
  const viewing = shownCommit !== undefined || shownPreview !== undefined;

  // The folders git looks for commit in, the first that's there (see above).
  function foldersOf(commit: CommitArtifact) {
    return [commit.folder, cwd].filter((folder) => folder !== undefined);
  }

  function open(commit: CommitArtifact) {
    setShownKey(ChatArtifacts.keyOf(commit));
    focus.toBackArrow();
  }

  function stepTo(commit: CommitArtifact) {
    setShownKey(ChatArtifacts.keyOf(commit));
  }

  function back() {
    if (shownKey) focus.toOpener(shownKey);
    setShownKey(undefined);
  }

  function openPreview(key: string) {
    onPreview(key);
    focus.toBackArrow();
  }

  function backFromPreview() {
    if (previewing) focus.toOpener(previewing);
    onPreview(undefined);
  }

  // The artifact as the list draws it: a preview and a pull request each on a card, and a
  // commit on a line. No other kind is reported, but one would be left out.
  function drawn(artifact: ReportedArtifact) {
    const key = ChatArtifacts.keyOf(artifact);
    if (ArtifactKinds.isPreview(artifact)) {
      return (
        <PreviewCard
          preview={artifact}
          folder={cwd}
          host={host}
          shown={shown && !viewing}
          arrived={arrivals.arrived(key)}
          openerRef={focus.openerRef(key)}
          onOpen={() => openPreview(key)}
        />
      );
    }
    if (ArtifactKinds.isPullRequest(artifact)) {
      const onItsBranch = commits.filter((commit) => commit.branch !== undefined && commit.branch === artifact.branch).length;
      return <PullRequestCard pullRequest={artifact} commits={onItsBranch} arrived={arrivals.arrived(key)} />;
    }
    if (!ArtifactKinds.isCommit(artifact)) return null;
    return (
      <CommitRow
        commit={artifact}
        folders={foldersOf(artifact)}
        host={host?.name}
        finder={finder}
        arrived={arrivals.arrived(key)}
        lineRef={focus.openerRef(key)}
        onOpen={() => open(artifact)}
      />
    );
  }

  return (
    <div className="relative h-full">
      <div inert={viewing} className={`flex h-full flex-col ${viewing ? 'invisible' : ''}`}>
        <header className={`flex shrink-0 flex-col pt-2.5 pb-3 pl-4 ${SidePanelCorner.CLEAR}`}>
          <h2 className="text-subtitle text-foreground">Artifacts</h2>
          <p className="text-small text-muted-foreground">{made || 'Nothing yet'}</p>
        </header>
        {artifacts.length === 0 ? (
          <div className="flex min-h-0 flex-1 flex-col items-center justify-center gap-2 px-8 pb-16 text-center">
            <GitCommit size={20} aria-hidden="true" className="text-passive" />
            <p className="max-w-[300px] text-control text-muted-foreground">
              The pages Claude makes for you to look at, the commits it makes and the pull requests it opens in this session show here.
            </p>
          </div>
        ) : (
          <div className="flex min-h-0 flex-1 flex-col scroll-pt-8 gap-4 overflow-y-auto pb-4 [scrollbar-color:var(--color-scrollbar)_transparent] [scrollbar-width:thin]">
            {ArtifactDays.of(artifacts).map((day) => (
              <section key={day.start} className="flex flex-col gap-1">
                <h3 className="sticky top-0 z-10 bg-background px-4 py-1 text-small font-medium text-muted-foreground">{ChatTime.day(day.start)}</h3>
                <ul className="flex flex-col gap-2 px-4">
                  {day.artifacts.map((artifact) => (
                    <li key={ChatArtifacts.keyOf(artifact)}>{drawn(artifact)}</li>
                  ))}
                </ul>
              </section>
            ))}
          </div>
        )}
      </div>
      {shownPreview ? (
        <div className="absolute inset-0">
          <PreviewView
            key={previewing}
            preview={shownPreview}
            folder={cwd}
            host={host}
            shown={shown}
            backArrow={focus.backArrow}
            onBack={backFromPreview}
          />
        </div>
      ) : shownCommit ? (
        <div className="absolute inset-0">
          <CommitView
            commit={shownCommit}
            folders={foldersOf(shownCommit)}
            host={host?.name}
            finder={finder}
            backArrow={focus.backArrow}
            onNewer={newer ? () => stepTo(newer) : undefined}
            onOlder={older ? () => stepTo(older) : undefined}
            onBack={back}
          />
        </div>
      ) : null}
    </div>
  );
}
