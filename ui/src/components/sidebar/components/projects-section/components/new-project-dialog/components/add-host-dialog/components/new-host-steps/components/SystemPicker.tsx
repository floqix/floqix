import { RadioGroup } from 'radix-ui';
import {
  HostSetup,
  type HostSystem,
} from '@/components/sidebar/components/projects-section/components/new-project-dialog/components/add-host-dialog/lib/hostSetup';

// A tile: its name over a word on what it needs, in a 1px grey edge with 8px corners,
// that fills 4% while pointed at; the one picked has a near-black edge and a 7% fill.
// Changes ease over 150ms. Keyboard focus shows the app's grey outline 2px out. Kept
// whole for Tailwind to find.
const TILE =
  'flex cursor-pointer flex-col items-start gap-0.5 rounded-md border px-3 py-2 text-left outline-none transition-[background-color,border-color] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none data-[state=unchecked]:border-border data-[state=unchecked]:hover:bg-interactive-hover data-[state=checked]:border-primary data-[state=checked]:bg-interactive-active';

// The system of the computer a new container goes on, as three tiles in a row, Linux,
// macOS and Windows, of which one is picked (value), or none yet. The one picked goes to onChange. The arrow
// keys move between them, as in any group of radio buttons.
interface SystemPickerProps {
  value: HostSystem | undefined;
  onChange: (system: HostSystem) => void;
}

export function SystemPicker({ value, onChange }: SystemPickerProps) {
  // Radix hands back the value of the tile picked, which is one of the systems.
  function handleValueChange(next: string) {
    const system = HostSetup.SYSTEMS.find((each) => each === next);
    if (system) onChange(system);
  }

  return (
    <RadioGroup.Root value={value ?? ''} onValueChange={handleValueChange} aria-label="The computer's system" className="grid grid-cols-3 gap-2">
      {HostSetup.SYSTEMS.map((system) => (
        <RadioGroup.Item key={system} value={system} className={TILE}>
          <span className="text-label font-medium text-foreground">{HostSetup.GUIDES[system].name}</span>
          <span className="text-small text-muted-foreground">{HostSetup.GUIDES[system].needs}</span>
        </RadioGroup.Item>
      ))}
    </RadioGroup.Root>
  );
}
