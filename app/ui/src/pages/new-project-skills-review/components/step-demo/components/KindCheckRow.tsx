import type { Checkbox as RadixCheckbox } from 'radix-ui';
import { Checkbox } from '@/components/common/Checkbox';
import type { CustomizationKind } from '../../../lib/customization-kind/customizationKind';
import type { DemoCustomization } from '../../../lib/interfaces/DemoCustomization';
import type { ProjectDraft } from '../../../lib/projectDraft';

// The row over a kind's rows, as Add skills has over the skills it found: a checkbox that picks all
// of those found, or takes them all off, and how many of the kind (items) are picked.
interface KindCheckRowProps {
  draft: ProjectDraft;
  kind: CustomizationKind;
  items: DemoCustomization[];
  found: DemoCustomization[];
}

export function KindCheckRow({ draft, kind, items, found }: KindCheckRowProps) {
  const picks = draft.picks();
  const pickable = found.filter((item) => !item.gone);
  const picked = pickable.filter((item) => picks.has(item.id));
  const all = pickable.length > 0 && picked.length === pickable.length;
  const some = picked.length > 0 && !all;

  function handleCheckedChange(checked: RadixCheckbox.CheckedState) {
    draft.pick(
      pickable.map((item) => item.id),
      checked === true,
    );
  }

  return (
    <label className="sticky top-0 z-10 flex cursor-pointer items-center gap-3 border-b border-border bg-block-header px-3 py-2">
      <Checkbox checked={some ? 'indeterminate' : all} disabled={pickable.length === 0} onCheckedChange={handleCheckedChange} />
      <span className="min-w-0 flex-1 truncate text-small font-medium text-foreground">{kind.title}</span>
      <span className="shrink-0 text-small text-muted-foreground tabular-nums">
        {items.filter((item) => picks.has(item.id)).length} of {items.length}
      </span>
    </label>
  );
}
