import { useRef, useState, type ComponentType, type KeyboardEvent } from 'react';
import { StopKeys } from '@/components/claude-input/lib/stopKeys';
import { PageButtons } from '@/components/common/lib/pageButtons';
import { IdSource } from '@/lib/idSource';
import type { Answer, PromptedChatProps } from '@/pages/permission-diff-review/lib/interfaces/PromptedChatProps';
import type { SampleChange } from '@/pages/permission-diff-review/lib/interfaces/SampleChange';
import { SamplePick } from '@/pages/permission-diff-review/lib/samplePick';
import { SamplePicker } from './components/SamplePicker';

// What came of the change, under the chat.
const OUTCOMES: Record<Answer, string> = {
  allow: 'You allowed it, and Claude made the change.',
  deny: 'You denied it, which stopped Claude. The file is as it was.',
};

// A chat in which Claude waits for you to allow a change, 560px tall, as the app's is at its
// default size, drawn by an option (Chat). Over it are the pick that every demo shares, which
// change that is (SamplePicker), and what to try (hint); under it, what came of your answer, and
// Ask again.
interface DemoFrameProps {
  hint: string;
  Chat: ComponentType<PromptedChatProps>;
}

export function DemoFrame({ hint, Chat }: DemoFrameProps) {
  const sample = SamplePick.useSample();
  const runIds = IdSource.useIdSource();
  const [runId, setRunId] = useState(0);

  function handleAskAgain() {
    setRunId(runIds.newId());
  }

  return (
    <div className="flex flex-col gap-3">
      <SamplePicker picked={sample} />
      <p className="text-small text-pretty text-muted-foreground">{hint}</p>
      <DemoRun key={`${sample.label} ${runId}`} sample={sample} takesFocus={runId > 0} Chat={Chat} onAskAgain={handleAskAgain} />
    </div>
  );
}

// One time that Claude asks, until Ask again (onAskAgain) or another change has it ask afresh.
interface DemoRunProps {
  sample: SampleChange;
  takesFocus: boolean;
  Chat: ComponentType<PromptedChatProps>;
  onAskAgain: () => void;
}

function DemoRun({ sample, takesFocus, Chat, onAskAgain }: DemoRunProps) {
  const [answer, setAnswer] = useState<Answer>();
  const againRef = useRef<HTMLButtonElement>(null);

  // The focus goes on to Ask again, as what had it goes with the prompt.
  function handleAnswer(next: Answer) {
    setAnswer(next);
    againRef.current?.focus({ preventScroll: true });
  }

  // Escape or Ctrl+C anywhere in the chat denies, as in the app.
  function handleKeyDown(event: KeyboardEvent) {
    if (answer || event.defaultPrevented || !StopKeys.isStopKey(event.nativeEvent)) return;
    event.preventDefault();
    handleAnswer('deny');
  }

  function handleAskAgain() {
    onAskAgain();
  }

  return (
    <>
      <div
        onKeyDown={handleKeyDown}
        className="relative h-[560px] overflow-hidden rounded-[10px] border border-border bg-background [container-type:size]"
      >
        <Chat sample={sample} answer={answer} takesFocus={takesFocus} onAnswer={handleAnswer} />
      </div>
      <div className="flex min-h-7 items-center justify-between gap-4">
        <p aria-live="polite" className="min-w-0 text-small text-pretty text-muted-foreground">
          {answer ? OUTCOMES[answer] : 'Claude waits for your answer, and has written nothing yet.'}
        </p>
        <button ref={againRef} type="button" onClick={handleAskAgain} className={PageButtons.SECONDARY_SM}>
          Ask again
        </button>
      </div>
    </>
  );
}
