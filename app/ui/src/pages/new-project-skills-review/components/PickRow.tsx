import type { Checkbox as RadixCheckbox } from 'radix-ui';
import { Checkbox } from '@/components/common/Checkbox';
import type { DemoApp } from '../lib/demo-app/demoApp';
import type { DemoCustomization } from '../lib/interfaces/DemoCustomization';
import type { ProjectDraft } from '../lib/projectDraft';
import { CopyStatus } from './CopyStatus';
import { ResyncButton } from './ResyncButton';

// Something to pick for the project (item), as a row with a checkbox, drawn as Add skills draws a
// skill it found: its name over what it's for, whole, as that's what you pick by. A click anywhere on
// it picks it or takes it off. While the project has a copy, how that is comes under it, with Resync
// at the row's end when it needs one. One whose folder is gone can't be picked, and says why.
interface PickRowProps {
  demo: DemoApp;
  draft: ProjectDraft;
  item: DemoCustomization;
}

export function PickRow({ demo, draft, item }: PickRowProps) {
  const picked = draft.picks().has(item.id);
  const copy = picked ? demo.copyOf(item.id) : undefined;
  const unavailable = item.gone === true && !picked;

  function handleCheckedChange(checked: RadixCheckbox.CheckedState) {
    draft.pick([item.id], checked === true);
  }

  return (
    <li tabIndex={-1} className="flex items-start gap-3 px-3 py-2.5 outline-none">
      <label className={`flex min-w-0 flex-1 items-start gap-3 ${unavailable ? 'cursor-not-allowed' : 'cursor-pointer'}`}>
        <span className="flex h-5 items-center">
          <Checkbox checked={picked} disabled={unavailable} onCheckedChange={handleCheckedChange} />
        </span>
        <span className="flex min-w-0 flex-1 flex-col gap-0.5">
          <span className="truncate text-control font-medium text-foreground">{item.name}</span>
          <span className="text-small text-pretty text-muted-foreground">{item.gone ? "Its folder isn't there anymore." : item.description}</span>
          {copy && <CopyStatus copy={copy} />}
        </span>
      </label>
      {copy && <ResyncButton demo={demo} item={item} />}
    </li>
  );
}
