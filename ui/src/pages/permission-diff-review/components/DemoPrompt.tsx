import { useEffect, useRef, type ReactNode } from 'react';
import { PermissionPromptFocus } from '@/components/claude-input/components/text-box/lib/permissionPromptFocus';
import type { Answer } from '@/pages/permission-diff-review/lib/interfaces/PromptedChatProps';
import type { SampleChange } from '@/pages/permission-diff-review/lib/interfaces/SampleChange';
import { PromptWords } from '@/pages/permission-diff-review/lib/promptWords';
import { LineCounts } from './LineCounts';
import { PromptButtons } from './PromptButtons';

// The permission prompt in the text box's place, drawn as it is in the app (see
// PermissionPrompt), with how many lines the change adds and deletes after the question. Under
// that comes what an option shows of the change there (children), if anything, and at the left of
// the buttons, a button of its own (aside).
//
// It takes the focus as it comes, unless something else has it, when it's to (takesFocus).
interface DemoPromptProps {
  sample: SampleChange;
  takesFocus: boolean;
  onAnswer: (answer: Answer) => void;
  aside?: ReactNode;
  children?: ReactNode;
}

export function DemoPrompt({ sample, takesFocus, onAnswer, aside, children }: DemoPromptProps) {
  const promptRef = useRef<HTMLDivElement>(null);
  const { path, additions, deletions } = sample;

  useEffect(() => {
    if (takesFocus && PermissionPromptFocus.isFreeForCard()) promptRef.current?.focus({ preventScroll: true });
  }, [takesFocus]);

  return (
    <div ref={promptRef} role="group" aria-label="Permission prompt" tabIndex={-1} className="rounded-2xl border bg-card px-4 py-3.5 outline-none">
      <p className="flex flex-wrap items-baseline gap-x-2 text-label text-foreground">
        <span className="min-w-0 wrap-anywhere">{PromptWords.question(sample)}</span>
        <LineCounts additions={additions} deletions={deletions} />
      </p>
      {children && <div className="mt-2">{children}</div>}
      <div className="mt-2 flex flex-wrap items-center justify-end gap-1.5">
        {aside && <div className="mr-auto flex">{aside}</div>}
        <PromptButtons path={path} onAnswer={onAnswer} />
      </div>
    </div>
  );
}
