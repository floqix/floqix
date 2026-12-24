import { useState } from 'react';
import { GitCommit } from '@mynaui/icons-react';
import { SidePanelCorner } from '@/components/claude-input/components/chat-side-panel/lib/sidePanelCorner';
import { ChatArtifacts } from '@/components/claude-input/lib/chatArtifacts';
import type { CommitArtifact, Host, ReportedArtifact } from '@/lib/bridge';
import { CommitRow } from './components/commit-row/CommitRow';
import { CommitView } from './components/commit-view/CommitView';
import { PreviewCard } from './components/PreviewCard';
import { PreviewView } from './components/PreviewView';
import { PullRequestCard } from './components/PullRequestCard';
import { ArtifactViewFocus } from './lib/artifactViewFocus';
import { CommitPageFinder } from './lib/commitPageFinder';
import { NewArrivals } from './lib/newArrivals';

// count things of a kind (noun), as "1 commit" or "3 commits", or nothing for none.
function counted(count: number, noun: string) {
  if (count === 0) return '';
  return `${count} ${noun}${count === 1 ? '' : 's'}`;
}

// The side panel's Artifacts tab: what Claude made in the chat and reported, its
// artifacts (artifacts, the first report first; see ChatArtifacts), by kind, as the user
// picked from design reviews: the previews first, pages Claude made for you to look at,
// the newest at the top, each on a card of its own with a thumbnail of its page (see
// PreviewCard); then the pull requests, the newest at the top, each on a card of its own
// (see PullRequestCard); then the commits, the newest first, a line each, as git log lists
// them (see CommitRow). Over them, the panel's title, Artifacts, with how many of each
// there are; and before there are any, what will show here. What arrives while the chat is
// open lights up, and what it opened with doesn't (see NewArrivals).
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
// SidePanelCorner); each kind under a 12px medium grey caption, as a side panel's sections
// have, 20px apart; the list scrolling on its own under the title, with a thin scrollbar.
// Before there's anything, a 20px light grey commit icon over 13px grey words, in the
// middle. While a commit's or a preview's view is open, the list stays where it is under
// it, unseen.
interface ArtifactListProps {
  artifacts: ReportedArtifact[];
  cwd: string | undefined;
  host?: Host;
  shown: boolean;
  previewing: string | undefined;
  onPreview: (key: string | undefined) => void;
}

export function ArtifactList({ artifacts, cwd, host, shown, previewing, onPreview }: ArtifactListProps) {
  const arrivals = NewArrivals.useNewArrivals(artifacts.map((artifact) => ChatArtifacts.keyOf(artifact)));
  const focus = ArtifactViewFocus.useArtifactViewFocus();
  const finder = CommitPageFinder.useCommitPageFinder(window.artifacts.commitPage);
  // The key of the commit whose own view is open (see ChatArtifacts.keyOf), or undefined
  // while the list shows.
  const [shownKey, setShownKey] = useState<string>();
  const previews = artifacts.filter((artifact) => artifact.kind === 'preview').toReversed();
  const pullRequests = artifacts.filter((artifact) => artifact.kind === 'pull_request').toReversed();
  const commits = artifacts.filter((artifact) => artifact.kind === 'commit').toReversed();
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
          <div className="flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto px-2 pb-4 [scrollbar-color:var(--color-scrollbar)_transparent] [scrollbar-width:thin]">
            {previews.length > 0 ? (
              <section className="flex flex-col gap-1.5 px-2">
                <h3 className="text-small font-medium text-muted-foreground">{previews.length === 1 ? 'Preview' : 'Previews'}</h3>
                <ul className="flex flex-col gap-2">
                  {previews.map((preview) => {
                    const key = ChatArtifacts.keyOf(preview);
                    return (
                      <li key={key}>
                        <PreviewCard
                          preview={preview}
                          folder={cwd}
                          host={host}
                          shown={shown && !viewing}
                          arrived={arrivals.arrived(key)}
                          openerRef={focus.openerRef(key)}
                          onOpen={() => openPreview(key)}
                        />
                      </li>
                    );
                  })}
                </ul>
              </section>
            ) : null}
            {pullRequests.length > 0 ? (
              <section className="flex flex-col gap-1.5 px-2">
                <h3 className="text-small font-medium text-muted-foreground">{pullRequests.length === 1 ? 'Pull request' : 'Pull requests'}</h3>
                <ul className="flex flex-col gap-2">
                  {pullRequests.map((pullRequest) => {
                    const key = ChatArtifacts.keyOf(pullRequest);
                    const onItsBranch = commits.filter((commit) => commit.branch !== undefined && commit.branch === pullRequest.branch).length;
                    return (
                      <li key={key}>
                        <PullRequestCard pullRequest={pullRequest} commits={onItsBranch} arrived={arrivals.arrived(key)} />
                      </li>
                    );
                  })}
                </ul>
              </section>
            ) : null}
            {commits.length > 0 ? (
              <section className="flex flex-col gap-1">
                <h3 className="px-2 text-small font-medium text-muted-foreground">
                  Commits <span className="tabular-nums">{commits.length}</span>
                </h3>
                <ul className="flex flex-col">
                  {commits.map((commit) => {
                    const key = ChatArtifacts.keyOf(commit);
                    return (
                      <li key={key}>
                        <CommitRow
                          commit={commit}
                          folders={foldersOf(commit)}
                          host={host?.name}
                          finder={finder}
                          arrived={arrivals.arrived(key)}
                          lineRef={focus.openerRef(key)}
                          onOpen={() => open(commit)}
                        />
                      </li>
                    );
                  })}
                </ul>
              </section>
            ) : null}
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
