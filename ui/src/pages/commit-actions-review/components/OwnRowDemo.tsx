import { Copy, Github, Link, TextAlignLeft } from '@mynaui/icons-react';
import { DIALOG_BUTTONS_SMALL } from '@/components/common/dialog/Dialog';
import { DemoSettings } from '@/pages/commit-actions-review/lib/demoSettings';
import type { OptionViewProps } from '@/pages/commit-actions-review/lib/interfaces/OptionViewProps';
import { SampleCommits } from '@/pages/commit-actions-review/lib/sampleCommits';
import { CopyIcon } from './CopyIcon';
import { DemoCommitView } from './demo-commit-view/DemoCommitView';
import { OptionDemo } from './option-demo/OptionDemo';

// Option B working: an open commit's actions in a row of their own under its title (see
// OwnRowView).
export function OwnRowDemo() {
  return <OptionDemo hint="Try the row under the title. Then untick Pushed." View={OwnRowView} />;
}

// The commit with its actions in a row between its title and its message: Open on GitHub
// as the app's small grey button, as on the pull request's card, with GitHub's mark, then
// Copy link, Copy hash and Copy message as icons. Until the commit is pushed, the button
// and Copy link are greyed out, and the row ends by saying why, or says it under them where
// the panel is too narrow.
function OwnRowView(props: OptionViewProps) {
  const { commit } = props;
  const { pushed } = DemoSettings.useDemoSettings().switches();
  const unavailable = pushed ? undefined : 'Not pushed yet';
  const address = SampleCommits.address(commit);

  function handleOpen() {
    window.open(address);
  }

  return (
    <DemoCommitView
      {...props}
      underFacts={
        <div className="flex flex-wrap items-center gap-1 pt-1.5">
          <button type="button" disabled={!pushed} onClick={handleOpen} className={DIALOG_BUTTONS_SMALL.secondary}>
            <Github size={14} aria-hidden="true" />
            Open on GitHub
          </button>
          <CopyIcon label="Copy link" text={address} unavailable={unavailable} Icon={Link} />
          <CopyIcon label="Copy hash" text={commit.sha} Icon={Copy} />
          <CopyIcon label="Copy message" text={commit.message} Icon={TextAlignLeft} />
          {unavailable ? <p className="text-caption whitespace-nowrap text-passive">{unavailable}</p> : null}
        </div>
      }
    />
  );
}
