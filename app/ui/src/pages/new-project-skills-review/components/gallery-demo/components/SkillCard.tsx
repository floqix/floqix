import type { Checkbox as RadixCheckbox } from 'radix-ui';
import { Checkbox } from '@/components/common/Checkbox';
import type { DemoCustomization } from '../../../lib/interfaces/DemoCustomization';
import type { ProjectDraft } from '../../../lib/projectDraft';

// Something to pick (item) as a white card: its name with a checkbox across from it, over what it's
// for. A click anywhere on it picks it or takes it off, and while it's picked, its edge is dark.
interface SkillCardProps {
  draft: ProjectDraft;
  item: DemoCustomization;
}

export function SkillCard({ draft, item }: SkillCardProps) {
  const picked = draft.picks().has(item.id);
  const unavailable = item.gone === true && !picked;
  let edge = 'border-border hover:border-border-strong';
  if (picked) edge = 'border-primary';

  function handleCheckedChange(checked: RadixCheckbox.CheckedState) {
    draft.pick([item.id], checked === true);
  }

  return (
    <li className="flex">
      <label className={`flex min-w-0 flex-1 flex-col gap-1 rounded-md border bg-card p-3 ${unavailable ? 'cursor-not-allowed' : 'cursor-pointer'} ${edge}`}>
        <span className="flex items-center justify-between gap-2">
          <span className="min-w-0 truncate text-control font-medium text-foreground">{item.name}</span>
          <Checkbox checked={picked} disabled={unavailable} onCheckedChange={handleCheckedChange} />
        </span>
        <span className="text-small text-pretty text-muted-foreground">{item.gone ? "Its folder isn't there anymore." : item.description}</span>
      </label>
    </li>
  );
}
