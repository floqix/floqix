import type { ReactNode } from 'react';
import { ChevronLeft } from '@mynaui/icons-react';
import { PageButtons } from '@/components/common/lib/pageButtons';
import type { DemoApp } from '../lib/demo-app/demoApp';

// The bar over a page that an option opens in the session's place, as over every page of the app that
// opens from another: a quiet button that goes back to the session, with what's filled in kept, and
// what acts on the page at its other end (children).
interface BackBarProps {
  demo: DemoApp;
  children?: ReactNode;
}

export function BackBar({ demo, children }: BackBarProps) {
  function handleBack() {
    demo.leave();
  }

  return (
    <div className="flex h-10 shrink-0 items-center justify-between pr-4 pl-2">
      <button type="button" onClick={handleBack} className={PageButtons.QUIET_SM}>
        <ChevronLeft size={14} aria-hidden="true" />
        Session 1
      </button>
      {children}
    </div>
  );
}
