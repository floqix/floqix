import type { ReactNode } from 'react';
import { ChevronLeft } from '@mynaui/icons-react';
import { PageButtons } from '@/components/common/lib/pageButtons';
import { HostActionsMenu } from '@/components/hosts-page/components/HostActionsMenu';
import type { DemoHost } from '../lib/demo-host/demoHost';

// What the bar over a host's page has (host), as the app draws it (see HostPage): Hosts, which goes
// back to the Hosts page, and the host's ⋮, with what an option puts beside that (children). Here,
// each only says what it does in the app.
interface HostBarProps {
  host: DemoHost;
  children?: ReactNode;
}

export function HostBar({ host, children }: HostBarProps) {
  function handleBack() {
    host.goBack();
  }

  function handleNewProject() {
    host.startProject();
  }

  function handleRemove() {
    host.remove();
  }

  return (
    <>
      <button type="button" onClick={handleBack} className={PageButtons.QUIET_SM}>
        <ChevronLeft size={14} aria-hidden="true" />
        Hosts
      </button>
      <span className="flex items-center gap-1">
        {children}
        <HostActionsMenu listing={host.listing()} onNewProject={handleNewProject} onRemove={handleRemove} />
      </span>
    </>
  );
}
