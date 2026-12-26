import { useEffect, useRef, type ReactNode } from 'react';
import { ChevronLeft } from '@mynaui/icons-react';
import { PageButtons } from '@/components/common/lib/pageButtons';
import { HostActionsMenu } from '@/components/hosts-page/components/HostActionsMenu';
import type { DemoHost } from '../lib/interfaces/DemoHost';
import { HostIcon } from './HostIcon';

// What a host's page is laid out in, in options A to C, as a task's page is (see TaskEditor):
// a bar with Hosts, which goes back to the table (onBack), and the row's ⋮ at its other end;
// under it, in a column that scrolls, the host's kind, name and address (host), and what the
// option shows of it (children). The name isn't truncated, as it's where you can read it whole.
// As you open the page, the name takes the focus (takesFocus), so the keyboard goes on from
// there and a screen reader says where you are.
interface HostPageLayoutProps {
  host: DemoHost;
  takesFocus: boolean;
  onNewProject: () => void;
  onRemove: () => void;
  onBack: () => void;
  children: ReactNode;
}

export function HostPageLayout({ host, takesFocus, onNewProject, onRemove, onBack, children }: HostPageLayoutProps) {
  const headingRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    if (takesFocus) headingRef.current?.focus({ preventScroll: true });
  }, []);

  function handleBack() {
    onBack();
  }

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="flex h-10 shrink-0 items-center justify-between pr-4 pl-2">
        <button type="button" onClick={handleBack} className={PageButtons.QUIET_SM}>
          <ChevronLeft size={14} aria-hidden="true" />
          Hosts
        </button>
        <HostActionsMenu listing={host} onNewProject={onNewProject} onRemove={onRemove} />
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto pr-4 pl-4 [scrollbar-color:var(--color-scrollbar)_transparent] [scrollbar-width:thin]">
        <div className="centre-column @container flex flex-col gap-6 pt-3 pb-10">
          <header className="flex flex-col gap-1">
            <div className="flex min-w-0 items-start gap-2.5">
              <span className="flex h-[26px] items-center">
                <HostIcon kind={host.kind} large />
              </span>
              <h4 ref={headingRef} tabIndex={-1} className="min-w-0 text-heading [overflow-wrap:anywhere] text-foreground outline-none">
                {host.name}
              </h4>
            </div>
            <p className="text-control text-muted-foreground">{host.where}</p>
          </header>
          {children}
        </div>
      </div>
    </div>
  );
}
