import { CommitRow } from '@/components/claude-input/components/chat-side-panel/components/artifact-list/components/commit-row/CommitRow';
import type { DemoSession } from '../../lib/interfaces/DemoSession';
import { PreviewCard } from './components/PreviewCard';

// What a demo session made, in its side panel, as the app's list draws it (see
// ArtifactList), with previews added: under the title Artifacts and how many of each
// there are, the session's preview first, on a card of its own (see PreviewCard), whose
// button says where it opens (action) and whose note says where it's open now (note), a
// click on it going to onOpen; then its commits, the newest first, a line each, as the
// app's (see CommitRow).
//
// Its look: the app's list, the title 15px semibold over a 12px grey line, 16px in and
// clear of the panel's button in the top right corner; each kind under a 12px medium grey
// caption, the two 20px apart; the list scrolling on its own under the title.
interface ArtifactPanelProps {
  session: DemoSession;
  action: string;
  note?: string;
  onOpen: () => void;
}

export function ArtifactPanel({ session, action, note, onOpen }: ArtifactPanelProps) {
  const { preview, commits } = session;
  const newestFirst = commits.toReversed();
  const made = [preview ? '1 preview' : '', commits.length === 0 ? '' : `${commits.length} ${commits.length === 1 ? 'commit' : 'commits'}`]
    .filter(Boolean)
    .join(' · ');

  return (
    <div className="flex h-full flex-col">
      <header className="flex shrink-0 flex-col pt-2.5 pr-12 pb-3 pl-4">
        <h2 className="text-subtitle text-foreground">Artifacts</h2>
        <p className="text-small text-muted-foreground">{made || 'Nothing yet'}</p>
      </header>
      <div className="flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto px-2 pb-4 [scrollbar-color:var(--color-scrollbar)_transparent] [scrollbar-width:thin]">
        {preview ? (
          <section className="flex flex-col gap-1.5 px-2">
            <h3 className="text-small font-medium text-muted-foreground">Preview</h3>
            <PreviewCard preview={preview} action={action} note={note} onOpen={onOpen} />
          </section>
        ) : null}
        {commits.length > 0 ? (
          <section className="flex flex-col gap-1">
            <h3 className="px-2 text-small font-medium text-muted-foreground">
              Commits <span className="tabular-nums">{commits.length}</span>
            </h3>
            <ul className="flex flex-col">
              {newestFirst.map((commit) => (
                <li key={commit.sha}>
                  <CommitRow commit={commit} folders={[]} arrived={false} lineRef={() => {}} onOpen={() => {}} />
                </li>
              ))}
            </ul>
          </section>
        ) : null}
      </div>
    </div>
  );
}
