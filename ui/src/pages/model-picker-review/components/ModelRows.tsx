import { useState } from 'react';
import { DropdownMenu } from 'radix-ui';
import { Check } from 'lucide-react';
import { CollapseChevron } from '@/components/common/CollapseChevron';
import { MenuStyles } from '@/components/common/menuStyles';
import { DemoModels } from '@/pages/model-picker-review/lib/demoModels';

// A row, as the permission mode menu's are (see PermissionModePicker): 8px in at the
// sides, a 4% tint on the row under the pointer or keyboard and on the one in use, and a
// 14px check at its end on the one in use.
const ROW =
  'flex min-w-0 cursor-default gap-3 rounded-md px-2 py-1.5 outline-none data-highlighted:bg-interactive-hover data-[state=checked]:bg-interactive-hover';

// The models in a model menu, as claude lists them, under a small grey heading: Default
// and the four current models, each with its name in 12px text over what it's for in
// grey 11px text; then, past a hairline, More models, which opens the older models in
// place, each on one line, and folds them again. The menu opens with them open when one
// of them is in use. A check marks the model in use (value), and picking one hands its
// value to onPick and closes the menu.
interface ModelRowsProps {
  value: string;
  onPick: (value: string) => void;
}

export function ModelRows({ value, onPick }: ModelRowsProps) {
  const [olderShown, setOlderShown] = useState(DemoModels.isOlder(value));

  // More models opens or folds the older models, and keeps the menu open, as it picks
  // nothing.
  function handleMoreSelect(event: Event) {
    event.preventDefault();
    setOlderShown(!olderShown);
  }

  return (
    <>
      <DropdownMenu.Label className="px-2 py-1.5 text-micro-wide text-passive">Model</DropdownMenu.Label>
      <DropdownMenu.RadioGroup value={value} onValueChange={onPick} className="flex flex-col gap-px">
        {DemoModels.CURRENT.map((model) => (
          <DropdownMenu.RadioItem key={model.value} value={model.value} textValue={model.name} className={`${ROW} items-start`}>
            <span className="flex min-w-0 flex-1 flex-col gap-0.5">
              <span className="text-small text-foreground">{model.name}</span>
              <span className="text-caption-snug text-muted-foreground">{model.description}</span>
            </span>
            <DropdownMenu.ItemIndicator className="mt-0.5 shrink-0">
              <Check size={14} strokeWidth={1.5} aria-hidden="true" className="text-foreground" />
            </DropdownMenu.ItemIndicator>
          </DropdownMenu.RadioItem>
        ))}
      </DropdownMenu.RadioGroup>
      <DropdownMenu.Separator className={MenuStyles.SEPARATOR} />
      <DropdownMenu.Item
        onSelect={handleMoreSelect}
        aria-expanded={olderShown}
        className="flex cursor-default items-center gap-3 rounded-md px-2 py-1.5 text-small text-muted-foreground outline-none data-highlighted:bg-interactive-hover data-highlighted:text-foreground"
      >
        <span className="min-w-0 flex-1">More models</span>
        <CollapseChevron open={olderShown} animated />
      </DropdownMenu.Item>
      {olderShown && (
        <DropdownMenu.RadioGroup value={value} onValueChange={onPick} className="flex flex-col gap-px">
          {DemoModels.OLDER.map((model) => (
            <DropdownMenu.RadioItem key={model.value} value={model.value} textValue={model.name} className={`${ROW} items-center`}>
              <span className="min-w-0 flex-1 text-small text-foreground">{model.name}</span>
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
