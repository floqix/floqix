import { DropdownMenu } from 'radix-ui';
import { Check } from 'lucide-react';
import { MaxWarning } from '@/pages/model-picker-review/components/MaxWarning';
import { DemoModels } from '@/pages/model-picker-review/lib/demoModels';
import type { DemoModel } from '@/pages/model-picker-review/lib/interfaces/DemoModel';

// The effort levels in the effort menu, under a small grey heading: the levels the
// picked model has (model), low to high, each with its name in 12px text over what it's
// for in grey 11px text, as the model menu's rows are, and the amber triangle after Max.
// A check marks the level in use (value), and picking one hands its value to onPick and
// closes the menu.
interface EffortRowsProps {
  model: DemoModel;
  value: string;
  onPick: (value: string) => void;
}

export function EffortRows({ model, value, onPick }: EffortRowsProps) {
  return (
    <>
      <DropdownMenu.Label className="px-2 py-1.5 text-micro-wide text-passive">Effort</DropdownMenu.Label>
      <DropdownMenu.RadioGroup value={value} onValueChange={onPick} className="flex flex-col gap-px">
        {DemoModels.levelsOf(model).map((level) => (
          <DropdownMenu.RadioItem
            key={level.value}
            value={level.value}
            textValue={level.name}
            className="flex min-w-0 cursor-default items-start gap-3 rounded-md px-2 py-1.5 outline-none data-highlighted:bg-interactive-hover data-[state=checked]:bg-interactive-hover"
          >
            <span className="flex min-w-0 flex-1 flex-col gap-0.5">
              <span className="flex items-center gap-1 text-small text-foreground">
                {level.name}
                {level.value === 'max' && <MaxWarning />}
              </span>
              <span className="text-caption-snug text-muted-foreground">{level.description}</span>
            </span>
            <DropdownMenu.ItemIndicator className="mt-0.5 shrink-0">
              <Check size={14} strokeWidth={1.5} aria-hidden="true" className="text-foreground" />
            </DropdownMenu.ItemIndicator>
          </DropdownMenu.RadioItem>
        ))}
      </DropdownMenu.RadioGroup>
    </>
  );
}
