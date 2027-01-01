import { ChartNoAxesColumnIncreasing } from '@mynaui/icons-react';
import { DropdownMenu } from 'radix-ui';
import { Check } from 'lucide-react';
import type { ChatModels } from '../../lib/chatModels';
import { EffortLevels } from '../../lib/effortLevels';
import { PickerStyles } from '../../lib/pickerStyles';
import { PickerMenu } from '../picker-menu/PickerMenu';
import { DefaultEffortPicker } from './components/DefaultEffortPicker';
import { MaxWarning } from './components/MaxWarning';

// What the effort menu says while the level stays the same whichever is picked, as an
// organization's managed settings can have it.
const LOCKED_NOTE = 'Your organization sets the effort level.';

// The effort picker beside the model picker: how hard Claude works from the next message
// on, as picked in the chat's text box, or left to Claude Code's settings, for the model
// the chat works with (see ChatModels). Picking a level hands it to onChange, and the text
// box keeps it, for this chat alone, as /effort does. A model with no effort levels has no
// picker, and one that claude doesn't describe, as before it has said what it offers, offers
// every level.
//
// The button shows three rising bars, then the level the chat works at, such as "High",
// with the amber triangle at Max (see MaxWarning): the one the chat's claude says it works
// at, or else the one picked, or, for a model that hasn't it, the highest below it the
// model has, as Claude Code falls back; or else the one Claude Code's settings give (see
// ChatModels.effort). In a row that's out of room, the bars stand for the level (see
// FittedRow), which its tooltip says. It opens the effort menu, drawn as the model menu is
// (see PickerMenu), under a small grey heading: the levels the model has, low to high, each
// with what it's for, and a check on the one in use; then the level that new sessions start
// at, which can be changed there, and onDefaultChange hears of it (see DefaultEffortPicker).
// While an organization's managed settings lock the level, claude offers that one alone, so
// the button shows it, and the menu says so over it, and has no default to set.
interface EffortPickerProps {
  models: ChatModels;
  onChange: (effort: string) => void;
  onDefaultChange: () => void;
}

export function EffortPicker({ models, onChange, onDefaultChange }: EffortPickerProps) {
  if (!models.known()) return null;
  const levels = models.levels();
  if (levels.length === 0) return null;
  const locked = models.effortLocked();
  const shown = models.effort();
  const name = shown?.name ?? 'Effort';

  return (
    <PickerMenu
      button={
        <>
          <ChartNoAxesColumnIncreasing size={14} viewBox="1.2 1.2 21.6 21.6" stroke={1.35} aria-hidden="true" className="shrink-0" />
          <span className="min-w-0 truncate in-data-[without~=effort]:hidden">{name}</span>
          {shown?.value === 'max' && <MaxWarning />}
        </>
      }
      label={`Effort: ${name}`}
      title={`${locked ? 'Effort level, set by your organization' : 'Effort level for the next message'}: ${name}`}
    >
      <DropdownMenu.Label className={PickerStyles.HEADING}>Effort</DropdownMenu.Label>
      {locked && <p className={PickerStyles.NOTE}>{LOCKED_NOTE}</p>}
      <DropdownMenu.RadioGroup value={shown?.value ?? ''} onValueChange={onChange} className="flex flex-col gap-px">
        {EffortLevels.of(levels).map((level) => (
          <DropdownMenu.RadioItem key={level.value} value={level.value} textValue={level.name} disabled={locked} className={PickerStyles.ROW}>
            <span className="flex min-w-0 flex-1 flex-col gap-0.5">
              <span className={`flex items-center gap-1 ${PickerStyles.NAME}`}>
                {level.name}
                {level.value === 'max' && <MaxWarning />}
              </span>
              <span className={PickerStyles.DESCRIPTION}>{level.description}</span>
            </span>
            <DropdownMenu.ItemIndicator className="mt-0.5 shrink-0">
              <Check size={14} strokeWidth={1.5} aria-hidden="true" className="text-foreground" />
            </DropdownMenu.ItemIndicator>
          </DropdownMenu.RadioItem>
        ))}
      </DropdownMenu.RadioGroup>
      {!locked && <DefaultEffortPicker models={models} onChange={onDefaultChange} />}
    </PickerMenu>
  );
}
