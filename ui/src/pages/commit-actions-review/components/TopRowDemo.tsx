import { Copy, Link, TextAlignLeft } from '@mynaui/icons-react';
import { DemoSettings } from '@/pages/commit-actions-review/lib/demoSettings';
import type { OptionViewProps } from '@/pages/commit-actions-review/lib/interfaces/OptionViewProps';
import { SampleCommits } from '@/pages/commit-actions-review/lib/sampleCommits';
import { ActionsDivider } from './ActionsDivider';
import { CopyIcon } from './CopyIcon';
import { DemoCommitView } from './demo-commit-view/DemoCommitView';
import { OpenIcon } from './OpenIcon';
import { OptionDemo } from './option-demo/OptionDemo';

// Option A working: an open commit's four actions as icons in its top row, where the ⋯
// was (see TopRowView).
export function TopRowDemo() {
  return <OptionDemo hint="Point at the icons after the arrows, and click one. Then try 340, and untick Pushed." View={TopRowView} />;
}

// The commit with its actions at the end of the top row, after a thin line that sets them
// apart from the arrows, in the ⋯'s order and with its icons: Copy message, Open on
// GitHub, Copy link and Copy hash. Until the commit is pushed, the two in the middle are
// greyed out, and their tooltips say why.
function TopRowView(props: OptionViewProps) {
  const { commit } = props;
  const { pushed } = DemoSettings.useDemoSettings().switches();
  const unavailable = pushed ? undefined : 'Not pushed yet';
  const address = SampleCommits.address(commit);

  return (
    <DemoCommitView
      {...props}
      topEnd={
        <>
          <ActionsDivider />
          <CopyIcon label="Copy message" text={commit.message} Icon={TextAlignLeft} />
          <OpenIcon url={address} unavailable={unavailable} />
          <CopyIcon label="Copy link" text={address} unavailable={unavailable} Icon={Link} />
          <CopyIcon label="Copy hash" text={commit.sha} Icon={Copy} />
        </>
      }
    />
  );
}
