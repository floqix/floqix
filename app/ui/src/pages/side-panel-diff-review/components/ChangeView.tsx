import type { ReactNode, RefCallback } from 'react';
import { DemoDiff } from '@/pages/permission-diff-review/components/DemoDiff';
import { PromptButtons } from '@/pages/permission-diff-review/components/PromptButtons';
import type { Answer } from '@/pages/permission-diff-review/lib/interfaces/PromptedChatProps';
import { PromptWords } from '@/pages/permission-diff-review/lib/promptWords';
import type { DemoSession } from '@/pages/side-panel-diff-review/lib/demo-session/demoSession';

// All of the change Claude asks about, under the header an option gives it (header): the diff,
// which boxRef gets the box of, with long lines wrapped and the words that changed marked. Over
// the chat, it asks the question itself, as the permission prompt is out of view.
interface ChangeViewProps {
  session: DemoSession;
  header: ReactNode;
  boxRef?: RefCallback<HTMLElement>;
  onAnswer: (answer: Answer) => void;
}

export function ChangeView({ session, header, boxRef, onAnswer }: ChangeViewProps) {
  const { run, widths } = session.now;
  const change = run.latestChange();
  const asks = widths.covers() && run.phase === 'asking';

  return (
    <section aria-label={`Change to ${change.path}`} className="flex h-full flex-col bg-background">
      {header}
      {/* transition-none, as duration-200 alone has everything change over 200ms, its tab's
          visibility too, and what isn't visible yet can't take the focus. */}
      <div key={change.path} className="flex min-h-0 flex-1 animate-in flex-col border-t border-border transition-none duration-200 fade-in-0 motion-reduce:animate-none">
        <DemoDiff sample={change} size="panel" wraps boxRef={boxRef} />
      </div>
      {asks && (
        <footer className="flex shrink-0 flex-wrap items-center justify-between gap-x-4 gap-y-2 border-t border-border px-4 py-3">
          <p className="min-w-0 text-label wrap-anywhere">{PromptWords.question(change)}</p>
          <div className="ml-auto">
            <PromptButtons path={change.path} escapeDenies={false} onAnswer={onAnswer} />
          </div>
        </footer>
      )}
    </section>
  );
}
