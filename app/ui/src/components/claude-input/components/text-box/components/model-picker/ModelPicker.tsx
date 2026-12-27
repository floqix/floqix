import { useState } from 'react';
import { DropdownMenu } from 'radix-ui';
import { Check } from 'lucide-react';
import { NextMessagePicks } from '@/components/claude-input/lib/next-message-picks/nextMessagePicks';
import { CollapseChevron } from '@/components/common/CollapseChevron';
import { MenuStyles } from '@/components/common/lib/menuStyles';
import { PickerStyles } from '../../lib/pickerStyles';
import { ClaudeModels } from '../../services/claudeModels';
import { PickerMenu } from '../picker-menu/PickerMenu';

// The value of the Default row, which leaves the model to Claude Code's settings: claude's
// own name for its default, which the menu lists as Default in place of claude's row for
// it (see ClaudeModels.current).
const DEFAULT = 'default';

// The model picker after the context meter: which model Claude works with from the next
// message on, model being the one picked, or left out to leave it to Claude Code's settings.
// Picking one hands it to onChange, and the text box keeps it; the pick is also saved,
// for the next chat to start with (see NextMessagePicks).
//
// The button says the model the chat works with, such as "Opus 5.5" (see
// ClaudeModels.runs), and opens the model menu, drawn as the permission mode menu is (see
// PickerMenu), under a small grey heading: Default, which follows Claude Code's settings
// as the chat did before anything was picked, then the current models claude offers, each
// with what it's for, and a check on the one in use; then, past a hairline, More models,
// which opens the older ones in place, each on one line, and folds them again. The menu
// opens with them open while one of them is picked. The models are claude's own list (see
// ModelSettings in modelSettings.main.ts), so one shows up as soon as Claude Code offers
// it; until claude has said, as where it isn't installed, the picker shows nothing.
interface ModelPickerProps {
  model?: string;
  onChange: (model?: string) => void;
}

export function ModelPicker({ model, onChange }: ModelPickerProps) {
  const models = ClaudeModels.useClaudeModels();
  const [olderOpen, setOlderOpen] = useState(false);
  const settings = models.settings();
  if (!settings) return null;
  const olderShown = olderOpen || models.isOlder(model);
  const runs = models.runs(model);

  // Radix hands back the value of the row picked: Default's, or a model's.
  function handleValueChange(value: string) {
    const picked = value === DEFAULT ? undefined : value;
    NextMessagePicks.rememberModel(picked ?? null);
    onChange(picked);
  }

  // More models opens or folds the older models, and keeps the menu open, as it picks
  // nothing.
  function handleMoreSelect(event: Event) {
    event.preventDefault();
    setOlderOpen(!olderShown);
  }

  return (
    <PickerMenu button={<span className="min-w-0 truncate">{runs}</span>} label={`Model: ${runs}`} title={`Model for the next message: ${runs}`}>
      <DropdownMenu.Label className={PickerStyles.HEADING}>Model</DropdownMenu.Label>
      <DropdownMenu.RadioGroup value={model ?? DEFAULT} onValueChange={handleValueChange} className="flex flex-col gap-px">
        <DropdownMenu.RadioItem value={DEFAULT} textValue="Default" className={PickerStyles.ROW}>
          <span className="flex min-w-0 flex-1 flex-col gap-0.5">
            <span className={PickerStyles.NAME}>Default</span>
            <span className={PickerStyles.DESCRIPTION}>{settings.model}, as your Claude Code settings have it</span>
          </span>
          <DropdownMenu.ItemIndicator className="mt-0.5 shrink-0">
            <Check size={14} strokeWidth={1.5} aria-hidden="true" className="text-foreground" />
          </DropdownMenu.ItemIndicator>
        </DropdownMenu.RadioItem>
        {models.current().map((choice) => (
          <DropdownMenu.RadioItem key={choice.value} value={choice.value} textValue={choice.name} className={PickerStyles.ROW}>
            <span className="flex min-w-0 flex-1 flex-col gap-0.5">
              <span className={PickerStyles.NAME}>{choice.name}</span>
              {choice.description && <span className={PickerStyles.DESCRIPTION}>{choice.description}</span>}
            </span>
            <DropdownMenu.ItemIndicator className="mt-0.5 shrink-0">
              <Check size={14} strokeWidth={1.5} aria-hidden="true" className="text-foreground" />
            </DropdownMenu.ItemIndicator>
          </DropdownMenu.RadioItem>
        ))}
      </DropdownMenu.RadioGroup>
      {models.older().length > 0 && (
        <>
          <DropdownMenu.Separator className={MenuStyles.SEPARATOR} />
          <DropdownMenu.Item onSelect={handleMoreSelect} aria-expanded={olderShown} className={PickerStyles.FOLD_ROW}>
            <span className="min-w-0 flex-1">More models</span>
            <CollapseChevron open={olderShown} animated />
          </DropdownMenu.Item>
          {olderShown && (
            <DropdownMenu.RadioGroup value={model ?? DEFAULT} onValueChange={handleValueChange} className="flex flex-col gap-px">
              {models.older().map((choice) => (
                <DropdownMenu.RadioItem key={choice.value} value={choice.value} textValue={choice.name} className={PickerStyles.ROW_LINE}>
                  <span className={`min-w-0 flex-1 ${PickerStyles.NAME}`}>{choice.name}</span>
                  <DropdownMenu.ItemIndicator className="shrink-0">
                    <Check size={14} strokeWidth={1.5} aria-hidden="true" className="text-foreground" />
                  </DropdownMenu.ItemIndicator>
                </DropdownMenu.RadioItem>
              ))}
            </DropdownMenu.RadioGroup>
          )}
        </>
      )}
    </PickerMenu>
  );
}
