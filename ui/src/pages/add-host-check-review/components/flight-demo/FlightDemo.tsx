import { useLayoutEffect, useRef, useState, type FormEvent } from 'react';
import { DIALOG_BUTTONS } from '@/components/common/dialog/Dialog';
import { AddHostDemo } from '../../lib/addHostDemo';
import { ConnectionCheck } from '../../lib/connectionCheck';
import { ReducedMotion } from '../../lib/reducedMotion';
import { AddHostFields } from '../AddHostFields';
import { DemoBar } from '../DemoBar';
import { DemoWindow } from '../DemoWindow';
import { LandedHostRow } from '../LandedHostRow';
import { MiniSidebar } from '../MiniSidebar';
import { NewProjectPanel } from '../NewProjectPanel';
import { PanelFrame } from '../PanelFrame';
import { PopupLayer } from '../PopupLayer';
import { HostChip } from './components/HostChip';
import { ProgressEdge } from './components/ProgressEdge';

// How long the popup says the host is connected before it sets off, in ms.
const HOLD_MS = 350;

// How far the host's name sits in from the start of its card (HostChip), after the
// row's padding and server, and from the start of the address field, in px, so the name
// starts over the address as it was typed.
const NAME_IN_CARD = 32;
const NAME_IN_FIELD = 12;

// The host on its way to the sidebar, for the round of the demo it set off in: where it
// set off from, in the demo's window, and whether it has landed.
type Flight = { round: number; from?: { left: number; top: number }; landed: boolean };

// Option C: the host travels into the sidebar. Add host, or Enter in the field, starts a
// thin bar along the popup's top edge (ProgressEdge), and the line under the title says
// each step as it comes, and which of the three it is. The fields stay as they were but
// take no input, and Cancel turns into Stop, which ends the check. Once the host
// answers, the bar fills green and the line says it's connected; then the host's name
// lifts off the address field as a card (HostChip), the popups fade under it, and it
// travels to the place its row has made in the sidebar, where it becomes the row, lit up,
// with focus on it; Enter there opens New project on the host. Under reduced motion the
// host doesn't travel: the popups close and its row is there, as in A and B. When a step
// fails, the bar turns red where it stopped, the line says what went wrong and what to
// do, and Add host says Try again. Cancel, the ✕ or Escape start the demo over, as
// closing the popup and opening it again would.
export function FlightDemo() {
  const demo = AddHostDemo.useAddHostDemo(HOLD_MS);
  const { check, stage, round } = demo;
  const busy = check.phase === 'checking' || check.phase === 'connected';
  const closing = stage === 'closing';
  const windowRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLElement>(null);
  const rowRef = useRef<HTMLDivElement>(null);
  const [flight, setFlight] = useState<Flight | undefined>(undefined);
  // The flight of this round, as one from before the demo started over is over.
  const current = flight?.round === round ? flight : undefined;

  // As both popups start to close, the host sets off from the address field, or from the
  // nearest edge of the popup when New host has scrolled the field out of sight.
  useLayoutEffect(() => {
    if (!closing) return;
    const frame = windowRef.current?.getBoundingClientRect();
    const panel = panelRef.current?.getBoundingClientRect();
    const field = panelRef.current?.querySelector<HTMLInputElement>('input[placeholder="192.168.1.20"]')?.getBoundingClientRect();
    if (ReducedMotion.now() || !frame || !panel || !field) {
      setFlight({ round, landed: true });
      return;
    }
    const top = Math.min(Math.max(field.top + (field.height - 36) / 2, panel.top + 16), panel.bottom - 52);
    setFlight({ round, from: { left: field.left - frame.left + NAME_IN_FIELD - NAME_IN_CARD, top: top - frame.top }, landed: false });
  }, [closing, round]);

  function handleLanded() {
    setFlight((before) => (before && before.round === round ? { ...before, landed: true } : before));
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!busy) demo.submit();
  }

  function handleCancel() {
    if (check.phase === 'checking') demo.stop();
    else demo.startOver();
  }

  let description = <>A computer that runs the app's container, for your projects' sessions.</>;
  if (check.phase === 'checking') {
    description = (
      <>
        {ConnectionCheck.doing(check.step, demo.checked)}
        {check.slow && ' Still trying.'} <span className="text-passive">{check.step + 1} of 3</span>
      </>
    );
  } else if (check.phase === 'connected') {
    description = <>Connected to {demo.checked}.</>;
  } else if (check.phase === 'failed') {
    description = (
      <>
        <span className="text-destructive">{demo.failure.what}</span> {demo.failure.fix}
      </>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      <DemoBar outcome={demo.outcome} onOutcomeChange={demo.setOutcome} onStartOver={demo.startOver} />
      <DemoWindow
        ref={windowRef}
        sidebar={
          <MiniSidebar>
            {stage !== 'open' && (
              <LandedHostRow
                key={round}
                ref={rowRef}
                name={demo.checked}
                hidden={!current?.landed}
                onNewProject={demo.reopen}
                onRemove={demo.startOver}
              />
            )}
          </MiniSidebar>
        }
      >
        {(stage === 'open' || closing) && (
          <>
            <PopupLayer key={`project-${round}`} closing={closing} covered>
              <NewProjectPanel closing={closing} onClose={demo.startOver} />
            </PopupLayer>
            <PopupLayer key={`host-${round}`} closing={closing}>
              <PanelFrame
                ref={panelRef}
                title="Add a host"
                description={<p role="status">{description}</p>}
                edge={<ProgressEdge state={check} />}
                closing={closing}
                closeDisabled={check.phase === 'connected'}
                onClose={demo.startOver}
                onClosed={demo.closed}
              >
                <form onSubmit={handleSubmit} noValidate className="flex min-h-0 flex-col">
                  <AddHostFields
                    way={demo.way}
                    system={demo.system}
                    address={demo.address}
                    problem={demo.problem}
                    locked={busy}
                    onWayChange={demo.setWay}
                    onSystemChange={demo.setSystem}
                    onAddressChange={demo.changeAddress}
                  />
                  <div className="flex shrink-0 flex-wrap items-center justify-end gap-2 p-4 pt-3">
                    <button type="button" onClick={handleCancel} disabled={check.phase === 'connected'} className={DIALOG_BUTTONS.secondary}>
                      {check.phase === 'checking' ? 'Stop' : 'Cancel'}
                    </button>
                    <button type="submit" disabled={busy} className={DIALOG_BUTTONS.primary}>
                      {check.phase === 'failed' ? 'Try again' : 'Add host'}
                    </button>
                  </div>
                </form>
              </PanelFrame>
            </PopupLayer>
          </>
        )}
        {current?.from && !current.landed && (
          <HostChip name={demo.checked} from={current.from} windowRef={windowRef} targetRef={rowRef} onLanded={handleLanded} />
        )}
        {stage === 'reopened' && (
          <PopupLayer>
            <NewProjectPanel host={demo.checked} onClose={demo.closeReopened} />
          </PopupLayer>
        )}
      </DemoWindow>
    </div>
  );
}
