import { useLayoutEffect, useRef, useState } from 'react';
import { DropdownMenu } from 'radix-ui';
import { Check } from 'lucide-react';
import { NextMessagePicks } from '@/components/claude-input/lib/next-message-picks/nextMessagePicks';
import { CollapseChevron } from '@/components/common/CollapseChevron';
import { MenuStyles } from '@/components/common/lib/menuStyles';
import type { ChatModels } from '../../../lib/chatModels';
import { EffortLevels } from '../../../lib/effortLevels';
import { PickerStyles } from '../../../lib/pickerStyles';
import { MaxWarning } from './MaxWarning';

// The value of the row that leaves the default to Claude Code's settings.
const CLAUDE_CODE = 'claude-code';

// The foot of the effort menu, past a hairline: the effort level that new sessions start at,
// which the one picked above it overrides in its own session. One grey row says it, with an
// arrow, and unfolds the levels to pick it from in place, as the model menu's More models does
// the older ones: Claude Code's default, with the level that Claude Code's settings give for the
// model picked, then every level, as the default is for a new session with any model, with a
// check on the one that's set. Picking one sets it for the sessions you start from then on (see
// NextMessagePicks), and says so through onChange, for a session without a message yet, which
// goes by it too (see TextBoxContents). It leaves any other as it is, so the menu stays open,
// with the check moved, to show it has taken. It's folded each time the menu opens, and
// unfolding it scrolls the menu to the levels, where the window is too short to show them
// otherwise.
interface DefaultEffortPickerProps {
  models: ChatModels;
  onChange: () => void;
}

export function DefaultEffortPicker({ models, onChange }: DefaultEffortPickerProps) {
  const levelsRef = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [level, setLevel] = useState(() => NextMessagePicks.defaultEffort());
  const claudeCodeEffort = models.claudeCodeEffort();
  const shown = level === undefined ? claudeCodeEffort : EffortLevels.named(level);

  useLayoutEffect(() => {
    if (open) levelsRef.current?.scrollIntoView({ block: 'nearest' });
  }, [open]);

  // Unfolds the levels, or folds them again, and keeps the menu open, as it picks nothing.
  function handleToggle(event: Event) {
    event.preventDefault();
    setOpen(!open);
  }

  // Radix hands back the value of the row picked: a level's, or Claude Code's default's.
  function handleValueChange(value: string) {
    const picked = value === CLAUDE_CODE ? undefined : value;
    NextMessagePicks.setDefaultEffort(picked);
    setLevel(picked);
    onChange();
  }

  // Keeps the menu open as a row in it is picked.
  function handleSelect(event: Event) {
    event.preventDefault();
  }

  return (
    <>
      <DropdownMenu.Separator className={MenuStyles.SEPARATOR} />
      <DropdownMenu.Item onSelect={handleToggle} aria-expanded={open} className={PickerStyles.FOLD_ROW}>
        <span className="min-w-0 flex-1">Default for new sessions</span>
        {shown && <span className="shrink-0">{shown.name}</span>}
        <CollapseChevron open={open} animated />
      </DropdownMenu.Item>
      {open && (
        <DropdownMenu.RadioGroup ref={levelsRef} value={level ?? CLAUDE_CODE} onValueChange={handleValueChange} aria-label="Default for new sessions" className="flex flex-col gap-px">
          <DropdownMenu.RadioItem value={CLAUDE_CODE} textValue="Claude Code’s default" onSelect={handleSelect} className={PickerStyles.ROW}>
            <span className="flex min-w-0 flex-1 flex-col gap-0.5">
              <span className={PickerStyles.NAME}>Claude Code’s default</span>
              {claudeCodeEffort && <span className={PickerStyles.DESCRIPTION}>{claudeCodeEffort.name}, as your Claude Code settings have it</span>}
            </span>
            <DropdownMenu.ItemIndicator className="mt-0.5 shrink-0">
              <Check size={14} strokeWidth={1.5} aria-hidden="true" className="text-foreground" />
            </DropdownMenu.ItemIndicator>
          </DropdownMenu.RadioItem>
          {EffortLevels.ALL.map((each) => (
            <DropdownMenu.RadioItem key={each.value} value={each.value} textValue={each.name} onSelect={handleSelect} className={PickerStyles.ROW_LINE}>
              <span className={`flex min-w-0 flex-1 items-center gap-1 ${PickerStyles.NAME}`}>
                {each.name}
                {each.value === 'max' && <MaxWarning />}
              </span>
              <DropdownMenu.ItemIndicator className="shrink-0">
                <Check size={14} strokeWidth={1.5} aria-hidden="true" className="text-foreground" />
              </DropdownMenu.ItemIndicator>
            </DropdownMenu.RadioItem>
          ))}
        </DropdownMenu.RadioGroup>
      )}
    </>
  );
}
