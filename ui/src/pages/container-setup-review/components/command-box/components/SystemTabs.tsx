import { RadioGroup } from 'radix-ui';
import { DemoCommand, type CommandSystem } from '@/pages/container-setup-review/lib/demoCommand';

// A choice, as a question's chips look (see QuestionCard): 24px tall, 12px medium text,
// grey and darkening as you point at it, until it's the one picked, which is white, with a
// 1px shadow under it and near-black text. Kept whole for Tailwind to find.
const CHIP =
  'h-6 cursor-pointer rounded-md px-2 text-small font-medium whitespace-nowrap outline-none transition-[background-color,color,box-shadow] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none data-[state=checked]:bg-card data-[state=checked]:text-foreground data-[state=checked]:shadow-elevation-sm data-[state=unchecked]:text-muted-foreground data-[state=unchecked]:hover:text-foreground';

// Which system the command is for (value), at the head of its box, with Linux picked from
// the start, so the command shows without asking first. The one picked goes to onChange.
interface SystemTabsProps {
  value: CommandSystem;
  onChange: (system: CommandSystem) => void;
}

export function SystemTabs({ value, onChange }: SystemTabsProps) {
  // Radix hands back the value of the chip picked, which is one of the systems.
  function handleValueChange(next: string) {
    const picked = DemoCommand.SYSTEMS.find((each) => each.value === next);
    if (picked) onChange(picked.value);
  }

  return (
    <RadioGroup.Root value={value} onValueChange={handleValueChange} orientation="horizontal" aria-label="The other computer's system" className="flex gap-0.5">
      {DemoCommand.SYSTEMS.map((system) => (
        <RadioGroup.Item key={system.value} value={system.value} className={CHIP}>
          {system.label}
        </RadioGroup.Item>
      ))}
    </RadioGroup.Root>
  );
}
