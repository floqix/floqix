import { useRef, useState } from 'react';
import type { ComponentType } from 'react';
import type { DemoCommit } from '@/pages/commit-actions-review/lib/interfaces/DemoCommit';
import type { OptionViewProps } from '@/pages/commit-actions-review/lib/interfaces/OptionViewProps';
import { SampleCommits } from '@/pages/commit-actions-review/lib/sampleCommits';
import { DemoBar } from './components/DemoBar';
import { DemoCommitList } from './components/demo-commit-list/DemoCommitList';
import { DemoWindow } from './components/demo-window/DemoWindow';

// An option working: the switches, with what to try (hint), over a chat whose side panel
// shows a commit open, as the option draws it (View; see OptionViewProps). Its back arrow
// goes to the list, to the commit's line, where a click opens any commit again, with the
// focus on the back arrow.
interface OptionDemoProps {
  hint: string;
  View: ComponentType<OptionViewProps>;
}

export function OptionDemo({ hint, View }: OptionDemoProps) {
  // The hash of the commit that's open, or undefined while the list shows.
  const [openSha, setOpenSha] = useState<string | undefined>(SampleCommits.OPEN_FIRST);
  const backArrow = useRef<HTMLButtonElement>(null);
  // Each commit's line in the list, by its hash.
  const lines = useRef(new Map<string, HTMLButtonElement>());
  const commits = SampleCommits.COMMITS;
  const index = commits.findIndex((commit) => commit.sha === openSha);

  function open(sha: string) {
    setOpenSha(sha);
    requestAnimationFrame(() => backArrow.current?.focus());
  }

  function back() {
    const sha = openSha;
    setOpenSha(undefined);
    requestAnimationFrame(() => {
      if (sha) lines.current.get(sha)?.focus();
    });
  }

  function lineRef(sha: string) {
    return (line: HTMLButtonElement | null) => {
      if (line) lines.current.set(sha, line);
      else lines.current.delete(sha);
    };
  }

  // Steps to commit, when there's one that way.
  function stepTo(commit: DemoCommit | undefined) {
    return commit ? () => setOpenSha(commit.sha) : undefined;
  }

  return (
    <div className="flex flex-col gap-3">
      <DemoBar hint={hint} />
      <DemoWindow>
        {index === -1 ? (
          <DemoCommitList lineRef={lineRef} onOpen={open} />
        ) : (
          <View
            commit={commits[index]}
            backArrow={backArrow}
            onNewer={stepTo(commits[index - 1])}
            onOlder={stepTo(commits[index + 1])}
            onBack={back}
          />
        )}
      </DemoWindow>
    </div>
  );
}
