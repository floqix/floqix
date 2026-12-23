import { Copy, Link } from '@mynaui/icons-react';
import { CopyIcon } from '@/pages/commit-actions-review/components/CopyIcon';
import { DemoCommitView } from '@/pages/commit-actions-review/components/demo-commit-view/DemoCommitView';
import { OpenIcon } from '@/pages/commit-actions-review/components/OpenIcon';
import { OptionDemo } from '@/pages/commit-actions-review/components/option-demo/OptionDemo';
import { DemoSettings } from '@/pages/commit-actions-review/lib/demoSettings';
import type { OptionViewProps } from '@/pages/commit-actions-review/lib/interfaces/OptionViewProps';
import { SampleCommits } from '@/pages/commit-actions-review/lib/sampleCommits';
import { HashButton } from './components/HashButton';

// Option C working: each of an open commit's actions beside what it's about (see
// BesideView).
export function BesideDemo() {
  return <OptionDemo hint="Click the hash at the top, then the icon at the end of the title. Then untick Pushed." View={BesideView} />;
}

// The commit with each action beside what it's about: the hash at the top copies itself
// (see HashButton), a copy icon at the end of the title copies the whole message, and the
// line with the branch and time ends in GitHub's mark, which opens the commit's page, and
// a link icon, which copies its address. Until the commit is pushed, that line ends in
// "Not pushed yet" instead.
function BesideView(props: OptionViewProps) {
  const { commit } = props;
  const { pushed } = DemoSettings.useDemoSettings().switches();
  const address = SampleCommits.address(commit);

  return (
    <DemoCommitView
      {...props}
      topHash={<HashButton sha={commit.sha} short={SampleCommits.short(commit)} />}
      titleEnd={<CopyIcon label="Copy message" text={commit.message} Icon={Copy} />}
      factsEnd={
        pushed ? (
          <>
            <OpenIcon url={address} />
            <CopyIcon label="Copy link" text={address} Icon={Link} />
          </>
        ) : (
          <p className="pr-[5px] text-caption text-passive">Not pushed yet</p>
        )
      }
    />
  );
}
