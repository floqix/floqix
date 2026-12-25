import { useId, type Ref } from 'react';
import { RadioGroup } from 'radix-ui';
import { RadioItem } from '@/components/common/RadioItem';
import type { LimitDraft } from '../../lib/limitDraft';
import { HostsOnlyBadge } from './components/HostsOnlyBadge';
import { NumberField } from './components/NumberField';

// The values of the two radio buttons.
const UNLIMITED = 'unlimited';
const LIMITED = 'limited';

// The setting for how many of a project's sessions may run at the same time (draft), as the
// user picked in a design review: under its name, in 13px semibold as a field's label is,
// two radio buttons, a row each: Unlimited, selected unless there's a limit, and At most,
// with the field for the number beside it (NumberField, which numberRef is for). The field
// always shows, its number grey until At most is selected, and clicking or typing in it
// selects At most. Each change goes to onChange. Under them, in 12px grey, is what the pick
// does, or, once Save found a number it can't save (wrong), how to fix it, in red.
//
// While the project is on the local machine, where there's no limit to set (disabled), its
// name and its controls are grey and take no clicks, the keyboard passes over them, and a
// badge after the name (HostsOnlyBadge) says where the limit works, in place of the line
// under them.
interface LimitRadioGroupProps {
  draft: LimitDraft;
  wrong: boolean;
  disabled: boolean;
  numberRef: Ref<HTMLInputElement>;
  onChange: (draft: LimitDraft) => void;
}

export function LimitRadioGroup({ draft, wrong, disabled, numberRef, onChange }: LimitRadioGroupProps) {
  const id = useId();
  const nameId = `${id}-name`;
  const noteId = `${id}-note`;
  const note = draft.limited ? 'The rest wait their turn. Only running sessions count.' : 'Any number can run at the same time.';

  function handleValueChange(value: string) {
    onChange(draft.withLimited(value === LIMITED));
  }

  function handleNumberPress() {
    onChange(draft.withLimited(true));
  }

  function handleNumberType(typed: string) {
    onChange(draft.withTyped(typed));
  }

  function handleNumberStep(by: 1 | -1) {
    onChange(draft.withStep(by));
  }

  return (
    <div className="flex flex-col gap-1">
      <div className="flex flex-wrap items-center gap-2">
        <p id={nameId} className={`text-control font-semibold ${disabled ? 'text-muted-foreground' : 'text-foreground'}`}>
          Concurrent sessions
        </p>
        {disabled && <HostsOnlyBadge id={noteId} />}
      </div>
      <RadioGroup.Root
        value={draft.limited ? LIMITED : UNLIMITED}
        onValueChange={handleValueChange}
        disabled={disabled}
        aria-labelledby={nameId}
        aria-describedby={noteId}
        className={`flex flex-col text-label ${disabled ? 'text-muted-foreground' : 'text-foreground'}`}
      >
        <label className={`flex h-8 w-fit items-center gap-2.5 ${disabled ? 'cursor-not-allowed' : 'cursor-pointer'}`}>
          <RadioItem value={UNLIMITED} />
          Unlimited
        </label>
        <div className="flex h-8 items-center gap-2">
          <label className={`flex h-8 items-center gap-2.5 ${disabled ? 'cursor-not-allowed' : 'cursor-pointer'}`}>
            <RadioItem value={LIMITED} />
            At most
          </label>
          <NumberField
            ref={numberRef}
            noteId={noteId}
            value={draft.digits}
            quiet={!draft.limited}
            wrong={wrong}
            disabled={disabled}
            onPress={handleNumberPress}
            onType={handleNumberType}
            onStep={handleNumberStep}
          />
        </div>
      </RadioGroup.Root>
      {!disabled && (
        <p id={noteId} className={`text-small-relaxed ${wrong ? 'text-destructive' : 'text-muted-foreground'}`}>
          {wrong ? 'Enter a number, 1 or more.' : note}
        </p>
      )}
    </div>
  );
}
