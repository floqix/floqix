import { Switch } from '@/components/common/Switch';
import type { DemoApp } from '../../../lib/demo-app/demoApp';
import type { DemoCustomization } from '../../../lib/interfaces/DemoCustomization';
import type { ProjectDraft } from '../../../lib/projectDraft';
import { CopyStatus } from '../../CopyStatus';
import { ResyncButton } from '../../ResyncButton';

// Something the project can have (item), with a switch that gives it to the project at once, or takes
// it away: its name over what it's for, and while it's on, how its copy is, with Resync when it needs
// one.
interface SwitchRowProps {
  demo: DemoApp;
  draft: ProjectDraft;
  item: DemoCustomization;
}

export function SwitchRow({ demo, draft, item }: SwitchRowProps) {
  const on = draft.picks().has(item.id);
  const copy = on ? demo.copyOf(item.id) : undefined;

  function handleCheckedChange(checked: boolean) {
    demo.turn(item.id, checked);
  }

  return (
    <li tabIndex={-1} className="flex items-start gap-3 px-4 py-2.5 outline-none">
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <p className="truncate text-control font-medium text-foreground">{item.name}</p>
        <p className="text-small text-pretty text-muted-foreground">{item.gone ? "Its folder isn't there anymore." : item.description}</p>
        {copy && <CopyStatus copy={copy} />}
      </div>
      {copy && <ResyncButton demo={demo} item={item} />}
      <span className="flex h-7 items-center">
        <Switch checked={on} disabled={item.gone === true && !on} onCheckedChange={handleCheckedChange} aria-label={item.name} />
      </span>
    </li>
  );
}
