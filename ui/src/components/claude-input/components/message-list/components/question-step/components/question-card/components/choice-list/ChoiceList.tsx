import { useState } from 'react';
import { RadioGroup } from 'radix-ui';
import { AnswerSheet } from '@/components/claude-input/components/message-list/components/question-step/components/question-card/lib/answerSheet';
import { ChoiceRow } from './components/ChoiceRow';
import { OtherRow } from './components/OtherRow';
import { OptionPreview } from './lib/optionPreview';

// The options of the question at index question in sheet (see AnswerSheet), as a list
// to pick from: a row for each (ChoiceRow), then Other (OtherRow). The arrow keys move
// between a question's radio buttons, as in any group of them. Each row shows the number
// key that picks it, which the card listens for. When the options come with previews,
// the list takes the left half, and the right shows the preview of the option pointed
// at, or else the one picked, or else the first, as plain text in the grey well in mono
// that a permission prompt's command shows in (see OptionPreview). Where the two have less
// than 28rem, half of it is too narrow for a preview, so the well goes under the list, as
// wide as it. The rows' content, and the well, sit 12px in from the list's edges, so a
// list 12px wider than what's above it lines up with it.
interface ChoiceListProps {
  sheet: AnswerSheet;
  question: number;
}

export function ChoiceList({ sheet, question }: ChoiceListProps) {
  const asked = sheet.questions[question];
  // The label of the option pointed at or focused, for its preview.
  const [pointed, setPointed] = useState<string>();
  if (!asked) return null;
  const options = asked.options;
  const previewed =
    options.find((option) => option.label === pointed) ?? options.find((option) => sheet.isPicked(question, option.label)) ?? options[0];
  const previews = options.some((option) => option.preview);

  // Radix hands back the value of the row picked: an option's label, or Other's.
  function handleValueChange(value: string) {
    if (value === AnswerSheet.OTHER) sheet.pickOther(question);
    else sheet.pick(question, value);
  }

  const rows = (
    <>
      {options.map((option, index) => (
        <ChoiceRow
          key={option.label}
          label={option.label}
          description={option.description}
          multiSelect={asked.multiSelect}
          picked={sheet.isPicked(question, option.label)}
          keyHint={String(index + 1)}
          onToggle={() => sheet.pick(question, option.label)}
          onPoint={() => setPointed(option.label)}
        />
      ))}
      <OtherRow
        multiSelect={asked.multiSelect}
        picked={sheet.isOtherPicked(question)}
        text={sheet.otherText(question)}
        keyHint={String(options.length + 1)}
        onToggle={() => sheet.pickOther(question)}
        onWrite={(text) => sheet.writeOther(question, text)}
        onPoint={() => setPointed(undefined)}
      />
    </>
  );

  const picked = sheet.isOtherPicked(question) ? AnswerSheet.OTHER : (options.find((option) => sheet.isPicked(question, option.label))?.label ?? '');
  const list = asked.multiSelect ? (
    <div role="group" aria-label={asked.question} className="flex flex-col gap-0.5">
      {rows}
    </div>
  ) : (
    <RadioGroup.Root value={picked} onValueChange={handleValueChange} aria-label={asked.question} className="flex flex-col gap-0.5">
      {rows}
    </RadioGroup.Root>
  );

  if (!previews) return list;
  return (
    <div className="@container">
      <div className="grid items-start gap-3 @md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] @max-md:grid-cols-[minmax(0,1fr)]">
        {list}
        <pre className="overflow-x-auto rounded-md border border-border-strong bg-background px-2.5 py-1.5 font-mono text-small-code whitespace-pre text-chat-muted [scrollbar-width:none] @md:mr-3 @max-md:mx-3">
          {previewed?.preview ? OptionPreview.textOf(previewed.preview) : ''}
        </pre>
      </div>
    </div>
  );
}
