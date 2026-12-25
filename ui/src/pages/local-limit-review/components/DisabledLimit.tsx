import { RadioGroup } from 'radix-ui';
import { RadioItem } from '@/components/common/RadioItem';

// The app's setting for the limit (LimitRadioGroup) while it can't be used: its two radio
// buttons, on Unlimited, as that's what the project runs, and its number, all faded. The
// keyboard passes over them. noteId is the line that says why, for screen readers.
interface DisabledLimitProps {
  noteId: string;
}

export function DisabledLimit({ noteId }: DisabledLimitProps) {
  return (
    <RadioGroup.Root value="unlimited" disabled aria-label="Concurrent sessions" aria-describedby={noteId} className="flex flex-col text-label text-muted-foreground">
      <label className="flex h-8 w-fit cursor-not-allowed items-center gap-2.5">
        <RadioItem value="unlimited" />
        Unlimited
      </label>
      <div className="flex h-8 items-center gap-2">
        <label className="flex h-8 cursor-not-allowed items-center gap-2.5">
          <RadioItem value="limited" />
          At most
        </label>
        <input
          disabled
          value="3"
          readOnly
          aria-label="Max concurrent sessions"
          className="h-8 w-14 cursor-not-allowed rounded-md border border-transparent bg-field px-3 py-1 text-label text-muted-foreground tabular-nums opacity-60"
        />
      </div>
    </RadioGroup.Root>
  );
}
