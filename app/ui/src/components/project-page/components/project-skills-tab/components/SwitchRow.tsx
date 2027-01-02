import { Switch } from '@/components/common/Switch';
import type { SwitchableCustomization } from '../lib/SwitchableCustomization';

// A skill, an MCP server or a plugin on a project's page (item), with the switch that turns it on or
// off in the project at once (on, onTurn): its name over what it's for. One that isn't available has
// a switch that's off and disabled, and says why in place of what it's for.
//
// Its look: the name in 13px medium near-black, truncated where it's long, over up to two lines of
// 12px grey, with all of each as you point at it. The switch is at the end of the first line.
interface SwitchRowProps {
  item: SwitchableCustomization;
  on: boolean;
  onTurn: (on: boolean) => void;
}

export function SwitchRow({ item, on, onTurn }: SwitchRowProps) {
  const { name, line, isAvailable } = item;

  function handleCheckedChange(checked: boolean) {
    onTurn(checked);
  }

  return (
    <li className="flex items-start gap-3 px-4 py-2.5">
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <p title={name} className="truncate text-control font-medium text-foreground">
          {name}
        </p>
        <p title={line} className="line-clamp-2 text-small text-pretty wrap-anywhere text-muted-foreground">
          {line}
        </p>
      </div>
      <span className="flex h-7 shrink-0 items-center">
        <Switch checked={on} disabled={!isAvailable} onCheckedChange={handleCheckedChange} aria-label={name} />
      </span>
    </li>
  );
}
