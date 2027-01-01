import { DangerTriangle } from '@mynaui/icons-react';
import { DIALOG_BUTTONS_SMALL } from '@/components/common/dialog/Dialog';
import type { DemoContainer } from '../lib/demo-container/demoContainer';

// Asks before a demo's container is recreated with the folders you've chosen: how many sessions that
// stops, in amber, where Claude is working there, and what it keeps and loses, as Update on the Hosts
// page says it (see WhatItStops); with a button that recreates it, and one that leaves its folders as
// they are.
interface RecreateNoteProps {
  container: DemoContainer;
}

export function RecreateNote({ container }: RecreateNoteProps) {
  const working = container.sessionsAtWork();

  function handleRecreate() {
    container.start();
  }

  function handleLeave() {
    container.leaveAsItIs();
  }

  return (
    <div className="flex flex-col gap-2.5">
      {working > 0 && (
        <p className="flex items-start gap-2 rounded-lg border border-border bg-card px-3 py-2 text-control text-foreground">
          <DangerTriangle size={16} aria-hidden="true" className="mt-0.5 shrink-0 text-caution" />
          <span>
            Claude is working in {working} {working === 1 ? 'session' : 'sessions'} on {container.machine.address}. Changing its folders recreates the container, which stops{' '}
            {working === 1 ? 'it' : 'them'}, so you may want to wait until Claude is done.
          </span>
        </p>
      )}
      <p className="text-small text-pretty text-muted-foreground">
        {working === 0 && 'Changing its folders recreates the container. '}It keeps its projects, and Claude&apos;s sign-in and history. What Claude installed there with sudo is lost.
      </p>
      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={handleRecreate} className={DIALOG_BUTTONS_SMALL.primary}>
          Recreate the container
        </button>
        <button type="button" onClick={handleLeave} className={DIALOG_BUTTONS_SMALL.secondary}>
          Leave it as it is
        </button>
      </div>
    </div>
  );
}
