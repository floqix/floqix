import { ChartNoAxesColumnIncreasing } from '@mynaui/icons-react';
import { DropdownMenu } from 'radix-ui';
import { Check } from 'lucide-react';
import { NextMessagePicks } from '@/components/claude-input/lib/next-message-picks/nextMessagePicks';
import { EffortLevels } from './lib/effortLevels';
import { PickerStyles } from '../../lib/pickerStyles';
import { ClaudeModels } from '../../services/claudeModels';
import { PickerMenu } from '../picker-menu/PickerMenu';
import { MaxWarning } from './components/MaxWarning';

// What the effort menu says when the CLAUDE_CODE_EFFORT_LEVEL environment variable sets
// the level, which outranks any level picked, so none can be.
const PINNED_NOTE =
  "CLAUDE_CODE_EFFORT_LEVEL, in your Claude Code settings or the app's environment, sets the effort level for every session, so one picked here wouldn't take.";

// The effort picker beside the model picker: how hard Claude works from the next message
// on, effort being the level picked, or left out to leave it to Claude Code's settings,
// for the model picked (model, or left out for the one those settings give). Picking a level
// hands it to onChange, and the text box keeps it; the pick is also saved, for the next
// chat to start with (see NextMessagePicks). A model with no effort levels has no picker, and one
// that claude doesn't describe, as before it has said what it offers, offers every level.
//
// The button shows three rising bars, then the level the chat works at, such as "High",
// with the amber triangle at Max (see MaxWarning): the one picked, or, for a model that
// hasn't it, the highest below it the model has, as Claude Code falls back (see
// EffortLevels.fallback); or else the one Claude Code's settings give. In a row that's out
// of room, the bars stand for the level (see RowFit), which its tooltip says. It opens the
// effort menu, drawn as the model menu is (see PickerMenu), under a small grey heading:
// the levels the model has, low to high, each with what it's for, and a check on the one
// in use. While CLAUDE_CODE_EFFORT_LEVEL sets the level, the button shows that one, and
// the menu says so over its rows, which can't be picked.
interface EffortPickerProps {
  model?: string;
  effort?: string;
  onChange: (effort: string) => void;
}

export function EffortPicker({ model, effort, onChange }: EffortPickerProps) {
  const models = ClaudeModels.useClaudeModels();
  const settings = models.settings();
  if (!settings) return null;
  // A model claude doesn't describe, as when it hasn't said what it offers, has every
  // level while Claude Code's settings give it one, and claude falls back from any it
  // hasn't (see EffortLevels.fallback).
  const levels = models.levelsOf(model) ?? (settings.effort === undefined ? [] : EffortLevels.ALL.map((level) => level.value));
  if (levels.length === 0) return null;
  const wanted = settings.effortPinned ? settings.effort : (effort ?? settings.effort);
  const shown = wanted === undefined ? undefined : settings.effortPinned ? EffortLevels.named(wanted) : EffortLevels.fallback(levels, wanted);
  const name = shown?.name ?? 'Effort';

  // Radix hands back the value of the level picked, one of the model's.
  function handleValueChange(value: string) {
    NextMessagePicks.rememberEffort(value);
    onChange(value);
  }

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
      title={`${settings.effortPinned ? 'Effort level, set by CLAUDE_CODE_EFFORT_LEVEL' : 'Effort level for the next message'}: ${name}`}
    >
      <DropdownMenu.Label className={PickerStyles.HEADING}>Effort</DropdownMenu.Label>
      {settings.effortPinned && <p className={PickerStyles.NOTE}>{PINNED_NOTE}</p>}
      <DropdownMenu.RadioGroup value={shown?.value ?? ''} onValueChange={handleValueChange} className="flex flex-col gap-px">
        {EffortLevels.of(levels).map((level) => (
          <DropdownMenu.RadioItem key={level.value} value={level.value} textValue={level.name} disabled={settings.effortPinned} className={PickerStyles.ROW}>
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
    </PickerMenu>
  );
}
