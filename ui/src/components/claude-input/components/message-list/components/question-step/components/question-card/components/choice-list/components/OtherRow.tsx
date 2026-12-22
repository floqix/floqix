import type { ChangeEvent } from 'react';
import { Checkbox } from '@/components/common/Checkbox';
import { RadioItem } from '@/components/common/RadioItem';
import { AnswerSheet } from '@/components/claude-input/components/message-list/components/question-step/components/question-card/lib/answerSheet';

// The last row of a question's list, Other, for an answer of your own, drawn as the rows
// above it are (see ChoiceRow): a radio button, or a checkbox where you may pick more
// than one (multiSelect), with the number key that picks it at its end (keyHint). Once
// it's picked, a field opens under its label, with the cursor in it, for what you type
// (text), which goes to onWrite. A checkbox's click goes to onToggle, and pointing at the
// row or focusing it to onPoint.
//
// The field: 32px tall, white, with a 1px grey edge that turns the focus ring's grey
// while you type in it, and 8px corners, lined up with the label above it.
interface OtherRowProps {
  multiSelect: boolean;
  picked: boolean;
  text: string;
  keyHint?: string;
  onToggle: () => void;
  onWrite: (text: string) => void;
  onPoint: () => void;
}

export function OtherRow({ multiSelect, picked, text, keyHint, onToggle, onWrite, onPoint }: OtherRowProps) {
  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    onWrite(event.target.value);
  }

  return (
    <div
      onPointerEnter={onPoint}
      onFocus={onPoint}
      className={[
        'flex flex-col gap-2 rounded-lg px-3 py-2 transition-[background-color] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none',
        picked ? 'bg-interactive-active' : 'hover:bg-interactive-hover',
      ].join(' ')}
    >
      <label className="flex cursor-pointer items-center gap-3">
        <span className="flex h-5 shrink-0 items-center">
          {multiSelect ? (
            <Checkbox checked={picked} onCheckedChange={onToggle} aria-label={AnswerSheet.OTHER} />
          ) : (
            <RadioItem value={AnswerSheet.OTHER} aria-label={AnswerSheet.OTHER} />
          )}
        </span>
        <span className="min-w-0 flex-1 text-label text-foreground">{AnswerSheet.OTHER}</span>
        {keyHint && <kbd className="shrink-0 rounded-full bg-key-hint px-1.5 font-sans text-caption tabular-nums text-chat-muted">{keyHint}</kbd>}
      </label>
      {picked && (
        <input
          autoFocus
          value={text}
          onChange={handleChange}
          placeholder="Your own answer"
          aria-label="Your own answer"
          spellCheck={false}
          className="ml-7 h-8 min-w-0 rounded-lg border border-border bg-card px-3 py-1 text-label text-foreground outline-none placeholder:text-muted-foreground focus-visible:border-ring"
        />
      )}
    </div>
  );
}
