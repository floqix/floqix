import type { MouseEvent } from 'react';
import { X } from '@mynaui/icons-react';
import { IconButton } from '@/components/common/IconButton';
import { CustomizationKinds } from '../lib/customization-kind/customizationKinds';
import type { DemoApp } from '../lib/demo-app/demoApp';
import type { DemoCustomization } from '../lib/interfaces/DemoCustomization';
import type { ProjectDraft } from '../lib/projectDraft';
import { CopyStatus } from './CopyStatus';
import { ResyncButton } from './ResyncButton';

// Something the project has (item), in a list of only those: its name, with what it is after that
// when it isn't a skill, what it's for where there's room to say it (described), how the project's
// copy is, with Resync when it needs one, and an ✕ that takes it off the project. The focus then goes
// to the ✕ of the row that takes its place, or of the one before it.
interface PickedRowProps {
  demo: DemoApp;
  draft: ProjectDraft;
  item: DemoCustomization;
  described?: boolean;
}

export function PickedRow({ demo, draft, item, described = false }: PickedRowProps) {
  const copy = demo.copyOf(item.id);

  function handleRemove(event: MouseEvent<HTMLButtonElement>) {
    const row = event.currentTarget.closest('li');
    const next = row?.nextElementSibling ?? row?.previousElementSibling;
    draft.pick([item.id], false);
    next?.querySelector<HTMLElement>('[data-remove] button')?.focus({ preventScroll: true });
  }

  return (
    <li tabIndex={-1} className="flex items-start gap-2 py-2 pr-2 pl-3 outline-none">
      <div className="flex min-w-0 flex-1 flex-col gap-0.5 py-0.5">
        <p className="flex min-w-0 items-baseline gap-1.5">
          <span className="truncate text-control font-medium text-foreground">{item.name}</span>
          {item.kind !== CustomizationKinds.SKILL && <span className="shrink-0 text-small text-muted-foreground">{item.kind.one}</span>}
        </p>
        {described && <p className="text-small text-pretty text-muted-foreground">{item.description}</p>}
        {copy && <CopyStatus copy={copy} />}
      </div>
      <ResyncButton demo={demo} item={item} />
      <span data-remove className="flex h-7 items-center">
        <IconButton label={`Remove ${item.name}`} tooltip="Remove from this project" onClick={handleRemove}>
          <X size={14} aria-hidden="true" />
        </IconButton>
      </span>
    </li>
  );
}
