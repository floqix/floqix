import { useId, useState } from 'react';
import { Checkbox } from '@/components/common/Checkbox';
import { LimitNote } from '@/pages/session-limit-review/components/LimitNote';
import { NumberField } from '@/pages/session-limit-review/components/NumberField';
import type { LimitDraft } from '@/pages/session-limit-review/lib/LimitDraft';
import { ConcurrencyLimit } from '@/pages/session-limit-review/lib/concurrencyLimit';

// Option B's setting: a checkbox whose label says what checking it does, Limit concurrent
// sessions, unchecked unless there's a limit (draft). Checking it ends its line with "to"
// and the number field, over 150ms, with the number selected, so the line reads as a
// sentence. The line under it lines up with its label. Changes go to onChange, and wrong is
// set while the number can't be saved.
interface LimitCheckboxProps {
  draft: LimitDraft;
  wrong: boolean;
  onChange: (draft: LimitDraft) => void;
}

export function LimitCheckbox({ draft, wrong, onChange }: LimitCheckboxProps) {
  // Whether you've just checked it, rather than found a limit there.
  const [checked, setChecked] = useState(false);
  const id = useId();

  function handleCheckedChange(next: boolean | 'indeterminate') {
    setChecked(next === true);
    onChange({ ...draft, limited: next === true });
  }

  function handleNumberChange(number: string) {
    onChange({ ...draft, number });
  }

  return (
    <div className="flex flex-col">
      <div className="flex h-8 items-center gap-1 text-label text-foreground">
        <label className="flex cursor-pointer items-center gap-2.5">
          <Checkbox checked={draft.limited} onCheckedChange={handleCheckedChange} aria-describedby={`${id}-note`} />
          Limit concurrent sessions
        </label>
        {draft.limited && (
          <span className="flex animate-in items-center gap-2 duration-150 fade-in-0 motion-reduce:animate-none">
            to
            <NumberField
              label="Max concurrent sessions"
              noteId={`${id}-note`}
              value={draft.number}
              wrong={wrong}
              startSelected={checked}
              onChange={handleNumberChange}
            />
          </span>
        )}
      </div>
      <div className="pl-[26px]">
        <LimitNote id={`${id}-note`} fix={wrong ? ConcurrencyLimit.FIX : undefined}>
          {draft.limited ? ConcurrencyLimit.RULE : 'Unlimited until you check this.'}
        </LimitNote>
      </div>
    </div>
  );
}
