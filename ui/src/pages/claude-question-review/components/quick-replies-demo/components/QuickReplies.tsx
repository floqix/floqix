import { useState } from 'react';
import { Check } from '@mynaui/icons-react';
import type { AnswerSheet } from '@/pages/claude-question-review/lib/answerSheet';
import { OptionLabel } from '@/pages/claude-question-review/lib/optionLabel';
import { QuestionButtons } from '@/pages/claude-question-review/lib/questionButtons';

// An option's chip: 32px tall, 12px in at the sides, the 14px of a suggestion chip, near-
// black on white in a 1px grey edge, filling 4% while pointed at; one picked has a near-
// black edge and a 7% fill, with a tick. Keyboard focus shows the app's grey outline 2px
// out. Kept whole for Tailwind to find.
const CHIP =
  'inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full border px-3 text-label text-foreground outline-none transition-[background-color,border-color] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none';

// The answers to the question Claude asks now (sheet's shown question; see AnswerSheet),
// as chips over the text box, as quick replies sit over a messaging app's: a chip for
// each option, the one Claude recommends with Recommended in grey after its label. A
// click answers, and the next question comes; where you may pick more than one, a click
// picks or unpicks, and Done, in the accent blue, answers with what's picked. Under the
// chips, what the option pointed at means, or else the first; over them, when the
// options come with previews, its preview, in a grey well in mono. At the row's end,
// Skip, which tells Claude you'd rather not answer and stops it. The text box under it
// takes an answer of your own (see QuickRepliesDemo).
interface QuickRepliesProps {
  sheet: AnswerSheet;
}

export function QuickReplies({ sheet }: QuickRepliesProps) {
  const shown = sheet.shown();
  const asked = sheet.questions[shown];
  // The label of the chip pointed at or focused, for what it means and its preview.
  const [pointed, setPointed] = useState<string>();
  if (!asked) return null;
  const described = asked.options.find((option) => option.label === pointed) ?? asked.options[0];
  const previews = asked.options.some((option) => option.preview);

  function handleChipClick(label: string) {
    sheet.pick(shown, label);
    if (!asked?.multiSelect) sheet.goOn();
  }

  return (
    <div className="mb-2 flex flex-col gap-2">
      {previews && described?.preview && (
        <pre className="overflow-x-auto rounded-md border border-border-strong bg-background px-2.5 py-1.5 font-mono text-small-code whitespace-pre text-chat-muted [scrollbar-width:none]">
          {described.preview}
        </pre>
      )}
      <div role="group" aria-label={asked.question} className="flex flex-wrap items-center gap-1.5">
        {asked.options.map((option) => {
          const picked = sheet.isPicked(shown, option.label);
          return (
            <button
              key={option.label}
              type="button"
              aria-pressed={asked.multiSelect ? picked : undefined}
              onClick={() => handleChipClick(option.label)}
              onPointerEnter={() => setPointed(option.label)}
              onFocus={() => setPointed(option.label)}
              className={`${CHIP} ${picked ? 'border-primary bg-interactive-active' : 'border-border bg-card hover:bg-interactive-hover'}`}
            >
              {picked && <Check size={14} stroke={2} aria-hidden="true" />}
              {OptionLabel.nameOf(option.label)}
              {OptionLabel.isRecommended(option.label) && <span className="text-small text-chat-muted">Recommended</span>}
            </button>
          );
        })}
        {asked.multiSelect && (
          <button type="button" disabled={!sheet.isAnswered(shown)} onClick={() => sheet.goOn()} className={QuestionButtons.GO_ON}>
            Done
          </button>
        )}
        <span className="ml-auto">
          <button type="button" onClick={() => sheet.skip()} className={QuestionButtons.SKIP}>
            Skip
          </button>
        </span>
      </div>
      {described && <p className="px-1 text-small-relaxed text-chat-muted">{described.description}</p>}
    </div>
  );
}
