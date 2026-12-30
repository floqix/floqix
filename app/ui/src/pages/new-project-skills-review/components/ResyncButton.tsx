import type { MouseEvent } from 'react';
import { PageButtons } from '@/components/common/lib/pageButtons';
import type { DemoApp } from '../lib/demo-app/demoApp';
import type { DemoCustomization } from '../lib/interfaces/DemoCustomization';

// Copies something to the project again (item) while its copy is out of sync or couldn't be made,
// at once, without waiting for Save. There's no button while there's nothing to put right, so as it
// goes, the focus goes to the row it was in, which says how the copy is.
interface ResyncButtonProps {
  demo: DemoApp;
  item: DemoCustomization;
}

export function ResyncButton({ demo, item }: ResyncButtonProps) {
  const action = demo.copyOf(item.id)?.state.action;
  if (!action) return null;

  function handleClick(event: MouseEvent<HTMLButtonElement>) {
    event.currentTarget.closest('li')?.focus({ preventScroll: true });
    demo.resync(item.id);
  }

  return (
    <button type="button" aria-label={`${action}: ${item.name}`} onClick={handleClick} className={PageButtons.SECONDARY_SM}>
      {action}
    </button>
  );
}
