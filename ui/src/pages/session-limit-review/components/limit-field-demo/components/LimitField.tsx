import { useId } from 'react';
import { LimitNote } from '@/pages/session-limit-review/components/LimitNote';
import { NumberField } from '@/pages/session-limit-review/components/NumberField';
import type { LimitDraft } from '@/pages/session-limit-review/lib/LimitDraft';

// Option D's setting: the number field alone, under its label, in 13px semibold as other
// fields' are. While it's empty, its placeholder says Unlimited, and there's no limit
// (draft); a number in it is the limit. The line under it says so, as nothing else does.
// Changes go to onChange, and wrong is set while the number can't be saved.
interface LimitFieldProps {
  draft: LimitDraft;
  wrong: boolean;
  onChange: (draft: LimitDraft) => void;
}

export function LimitField({ draft, wrong, onChange }: LimitFieldProps) {
  const id = useId();

  function handleNumberChange(number: string) {
    onChange({ limited: number !== '', number });
  }

  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={`${id}-field`} className="text-control font-semibold text-foreground">
        Max concurrent sessions
      </label>
      <NumberField
        id={`${id}-field`}
        noteId={`${id}-note`}
        value={draft.limited ? draft.number : ''}
        placeholder="Unlimited"
        wrong={wrong}
        onChange={handleNumberChange}
      />
      <LimitNote id={`${id}-note`} fix={wrong ? 'Enter 1 or more, or leave it empty for unlimited.' : undefined}>
        Leave it empty for unlimited. With a limit, the rest wait their turn, and only running sessions count.
      </LimitNote>
    </div>
  );
}
