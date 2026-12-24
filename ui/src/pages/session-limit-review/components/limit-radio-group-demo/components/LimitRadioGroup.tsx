import { useId } from 'react';
import { RadioGroup } from 'radix-ui';
import { RadioItem } from '@/components/common/RadioItem';
import { LimitNote } from '@/pages/session-limit-review/components/LimitNote';
import { NumberField } from '@/pages/session-limit-review/components/NumberField';
import type { LimitDraft } from '@/pages/session-limit-review/lib/LimitDraft';
import { ConcurrencyLimit } from '@/pages/session-limit-review/lib/concurrencyLimit';

// The values of the two radio buttons.
const UNLIMITED = 'unlimited';
const LIMITED = 'limited';

// Option C's setting: under its name, in 13px semibold as a field's label is, two radio
// buttons, a row each: Unlimited, selected unless there's a limit (draft), and At most, with
// the number field beside it. The field always shows, its number grey until At most is
// selected, and clicking or typing in it selects At most. Changes go to onChange, and wrong
// is set while the number can't be saved.
interface LimitRadioGroupProps {
  draft: LimitDraft;
  wrong: boolean;
  onChange: (draft: LimitDraft) => void;
}

export function LimitRadioGroup({ draft, wrong, onChange }: LimitRadioGroupProps) {
  const id = useId();

  function handleValueChange(value: string) {
    onChange({ ...draft, limited: value === LIMITED });
  }

  function handleNumberPress() {
    onChange({ ...draft, limited: true });
  }

  function handleNumberChange(number: string) {
    onChange({ limited: true, number });
  }

  return (
    <div className="flex flex-col gap-1">
      <p id={`${id}-name`} className="text-control font-semibold text-foreground">
        Concurrent sessions
      </p>
      <RadioGroup.Root
        value={draft.limited ? LIMITED : UNLIMITED}
        onValueChange={handleValueChange}
        aria-labelledby={`${id}-name`}
        aria-describedby={`${id}-note`}
        className="flex flex-col text-label text-foreground"
      >
        <label className="flex h-8 w-fit cursor-pointer items-center gap-2.5">
          <RadioItem value={UNLIMITED} />
          Unlimited
        </label>
        <div className="flex h-8 items-center gap-2">
          <label className="flex h-8 cursor-pointer items-center gap-2.5">
            <RadioItem value={LIMITED} />
            At most
          </label>
          <NumberField
            label="At most"
            noteId={`${id}-note`}
            value={draft.number}
            quiet={!draft.limited}
            wrong={wrong}
            onPress={handleNumberPress}
            onChange={handleNumberChange}
          />
        </div>
      </RadioGroup.Root>
      <LimitNote id={`${id}-note`} fix={wrong ? ConcurrencyLimit.FIX : undefined}>
        {draft.limited ? ConcurrencyLimit.RULE : 'Any number can run at the same time.'}
      </LimitNote>
    </div>
  );
}
