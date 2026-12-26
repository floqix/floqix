import { Checkbox } from '@/components/common/Checkbox';
import { RadioItem } from '@/components/common/RadioItem';
import { OptionLabel } from '@/components/claude-input/components/message-list/components/question-step/lib/optionLabel';

// An option's row in a question's list: a radio button, or a checkbox where you may pick
// more than one (multiSelect), its label, with Recommended as a grey tag when Claude
// recommends it, what it means under it (description), and at its end the number key
// that picks it, when there is one (keyHint). A click anywhere on the row picks it, and
// a checkbox's goes to onToggle. Pointing at it or focusing it goes to onPoint, for the
// preview beside the list, or under it (see ChoiceList).
//
// Its look: 8px corners, 12px in at the sides and 8px from the top and bottom; the label
// in near-black 14px and the description in the chat's grey 12px under it. It fills 4%
// while pointed at, and 7% while picked.
interface ChoiceRowProps {
  label: string;
  description: string;
  multiSelect: boolean;
  picked: boolean;
  keyHint?: string;
  onToggle: () => void;
  onPoint: () => void;
}

export function ChoiceRow({ label, description, multiSelect, picked, keyHint, onToggle, onPoint }: ChoiceRowProps) {
  const name = OptionLabel.nameOf(label);

  return (
    <label
      onPointerEnter={onPoint}
      onFocus={onPoint}
      className={[
        'flex cursor-pointer items-start gap-3 rounded-lg px-3 py-2 transition-[background-color] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none',
        picked ? 'bg-interactive-active' : 'hover:bg-interactive-hover',
      ].join(' ')}
    >
      <span className="flex h-5 shrink-0 items-center">
        {multiSelect ? <Checkbox checked={picked} onCheckedChange={onToggle} aria-label={name} /> : <RadioItem value={label} aria-label={name} />}
      </span>
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="flex flex-wrap items-center gap-x-2 text-label break-words text-foreground">
          {name}
          {OptionLabel.isRecommended(label) && (
            <span className="rounded-full bg-key-hint px-1.5 text-caption font-medium text-chat-muted">Recommended</span>
          )}
        </span>
        {description && <span className="text-small-relaxed break-words text-chat-muted">{description}</span>}
      </span>
      {keyHint && <kbd className="mt-0.5 shrink-0 rounded-full bg-key-hint px-1.5 font-sans text-caption tabular-nums text-chat-muted">{keyHint}</kbd>}
    </label>
  );
}
