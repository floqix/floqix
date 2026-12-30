import { PageButtons } from '@/components/common/lib/pageButtons';
import type { DemoCustomization } from '../../../lib/interfaces/DemoCustomization';
import type { ProjectDraft } from '../../../lib/projectDraft';

// Something in the panel (item): its name over what it's for, and at its end the button that adds it
// to the project, which takes it off again once it's there. The button stays where it is, and keeps
// the focus. One whose folder is gone says so, and can't be added.
interface LibraryRowProps {
  draft: ProjectDraft;
  item: DemoCustomization;
}

export function LibraryRow({ draft, item }: LibraryRowProps) {
  const picked = draft.picks().has(item.id);
  const action = picked ? 'Remove' : 'Add';

  function handleClick() {
    draft.pick([item.id], !picked);
  }

  return (
    <li className="flex items-start gap-3 border-divider py-2.5 not-first:border-t">
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <p className="truncate text-control font-medium text-foreground">{item.name}</p>
        <p className="text-small text-pretty text-muted-foreground">{item.gone ? "Its folder isn't there anymore." : item.description}</p>
      </div>
      {(picked || !item.gone) && (
        <button type="button" aria-label={`${action} ${item.name}`} onClick={handleClick} className={picked ? PageButtons.QUIET_SM : PageButtons.SECONDARY_SM}>
          {action}
        </button>
      )}
    </li>
  );
}
