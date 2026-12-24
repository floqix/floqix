import { useId, useState } from 'react';
import { Checkbox } from '@/components/common/Checkbox';
import { LimitNote } from '@/pages/session-limit-review/components/LimitNote';
import { NumberField } from '@/pages/session-limit-review/components/NumberField';
import type { LimitDraft } from '@/pages/session-limit-review/lib/LimitDraft';
import { ConcurrencyLimit } from '@/pages/session-limit-review/lib/concurrencyLimit';

// Option A's setting: under its name, in 13px semibold as a field's label is, a checkbox,
// Unlimited, checked unless there's a limit (draft). Unchecking it shows At most and the
// number field on the same line, over 150ms, with the number selected. Changes go to
// onChange, and wrong is set while the number can't be saved.
interface UnlimitedCheckboxProps {
  draft: LimitDraft;
  wrong: boolean;
  onChange: (draft: LimitDraft) => void;
}

export function UnlimitedCheckbox({ draft, wrong, onChange }: UnlimitedCheckboxProps) {
  // Whether you've just unchecked it, rather than found a limit there.
  const [unchecked, setUnchecked] = useState(false);
  const id = useId();

  function handleCheckedChange(checked: boolean | 'indeterminate') {
    setUnchecked(!checked);
    onChange({ ...draft, limited: !checked });
  }

  function handleNumberChange(number: string) {
    onChange({ ...draft, number });
  }

  return (
    <div role="group" aria-labelledby={`${id}-name`} className="flex flex-col gap-1">
      <p id={`${id}-name`} className="text-control font-semibold text-foreground">
        Concurrent sessions
      </p>
      <div className="flex h-8 items-center gap-6 text-label text-foreground">
        <label className="flex cursor-pointer items-center gap-2.5">
          <Checkbox checked={!draft.limited} onCheckedChange={handleCheckedChange} />
          Unlimited
        </label>
        {draft.limited && (
          <label className="flex animate-in items-center gap-2 duration-150 fade-in-0 motion-reduce:animate-none">
            At most
            <NumberField noteId={`${id}-note`} value={draft.number} wrong={wrong} startSelected={unchecked} onChange={handleNumberChange} />
          </label>
        )}
      </div>
      <LimitNote id={`${id}-note`} fix={wrong ? ConcurrencyLimit.FIX : undefined}>
        {draft.limited ? ConcurrencyLimit.RULE : 'Any number can run at the same time.'}
      </LimitNote>
    </div>
  );
}
