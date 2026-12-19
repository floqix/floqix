import { useLayoutEffect, useRef, type FormEvent } from 'react';
import { DIALOG_BUTTONS } from '@/components/common/dialog/Dialog';
import { AddHostDemo } from '../../lib/addHostDemo';
import { AddHostFields } from '../AddHostFields';
import { DemoBar } from '../DemoBar';
import { DemoWindow } from '../DemoWindow';
import { LandedHostRow } from '../LandedHostRow';
import { MiniSidebar } from '../MiniSidebar';
import { NewProjectPanel } from '../NewProjectPanel';
import { PanelFrame } from '../PanelFrame';
import { PopupLayer } from '../PopupLayer';
import { CheckList } from './components/CheckList';
import { HeightMorph } from './lib/heightMorph';

// How long the popup says the host is connected before both popups close, in ms.
const HOLD_MS = 700;

// Option B: the check, step by step. Add host, or Enter in the field, turns the popup's
// fields into the list of what the app checks (CheckList), the popup's height following
// it, and the line under the title says what it's checking. Each step spins, then ticks
// green, in turn, and Stop ends the check and brings the fields back. Once all three have
// passed, the line says the host is connected, for a moment; then both popups close and
// the host's row comes into the sidebar, lit up, with focus on it, where Enter opens New
// project on the host. When a step fails, it turns red, with what went wrong and what to
// do under it, and Back brings the fields back with focus in the address, or Try again
// checks again. Cancel, the ✕ or Escape start the demo over, as closing the popup and
// opening it again would.
export function StepsDemo() {
  const demo = AddHostDemo.useAddHostDemo(HOLD_MS);
  const { check, stage } = demo;
  const listing = check.phase !== 'idle';
  const closing = stage === 'closing';
  const body = HeightMorph.useHeightMorph<HTMLDivElement>(listing);
  const panelRef = useRef<HTMLElement>(null);
  // Whether Back brought the fields back, which then puts focus in the address.
  const backed = useRef(false);

  useLayoutEffect(() => {
    if (listing || !backed.current) return;
    backed.current = false;
    panelRef.current?.querySelector<HTMLInputElement>('input[placeholder="192.168.1.20"]')?.focus();
  }, [listing]);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (check.phase === 'idle' || check.phase === 'failed') demo.submit();
  }

  function handleBack() {
    backed.current = true;
    demo.stop();
  }

  let description = "A computer that runs the app's container, for your projects' sessions.";
  if (check.phase === 'checking') description = `Checking that the app can reach ${demo.checked}.`;
  else if (check.phase === 'connected') description = `Connected to ${demo.checked}.`;
  else if (check.phase === 'failed') description = `The app couldn't connect to ${demo.checked}.`;

  let buttons = (
    <>
      <button type="button" onClick={demo.startOver} className={DIALOG_BUTTONS.secondary}>
        Cancel
      </button>
      <button type="submit" className={DIALOG_BUTTONS.primary}>
        Add host
      </button>
    </>
  );
  if (check.phase === 'checking' || check.phase === 'connected') {
    buttons = (
      <button type="button" autoFocus disabled={check.phase === 'connected'} onClick={demo.stop} className={DIALOG_BUTTONS.secondary}>
        Stop
      </button>
    );
  } else if (check.phase === 'failed') {
    buttons = (
      <>
        <button type="button" onClick={handleBack} className={DIALOG_BUTTONS.secondary}>
          Back
        </button>
        <button type="submit" autoFocus className={DIALOG_BUTTONS.primary}>
          Try again
        </button>
      </>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      <DemoBar outcome={demo.outcome} onOutcomeChange={demo.setOutcome} onStartOver={demo.startOver} />
      <DemoWindow
        sidebar={
          <MiniSidebar>
            {(stage === 'landed' || stage === 'reopened') && (
              <LandedHostRow key={demo.round} name={demo.checked} onNewProject={demo.reopen} onRemove={demo.startOver} />
            )}
          </MiniSidebar>
        }
      >
        {(stage === 'open' || closing) && (
          <>
            <PopupLayer key={`project-${demo.round}`} closing={closing} covered>
              <NewProjectPanel closing={closing} onClose={demo.startOver} />
            </PopupLayer>
            <PopupLayer key={`host-${demo.round}`} closing={closing}>
              <PanelFrame
                ref={panelRef}
                title="Add a host"
                description={<p role="status">{description}</p>}
                closing={closing}
                closeDisabled={check.phase === 'connected'}
                onClose={demo.startOver}
                onClosed={demo.closed}
              >
                <form onSubmit={handleSubmit} noValidate className="flex min-h-0 flex-col">
                  <div ref={body} className="flex min-h-0 flex-col overflow-hidden">
                    {listing ? (
                      <CheckList state={check} address={demo.checked} failure={demo.failure} />
                    ) : (
                      <AddHostFields
                        way={demo.way}
                        system={demo.system}
                        address={demo.address}
                        problem={demo.problem}
                        onWayChange={demo.setWay}
                        onSystemChange={demo.setSystem}
                        onAddressChange={demo.changeAddress}
                      />
                    )}
                  </div>
                  <div className="flex shrink-0 flex-wrap items-center justify-end gap-2 p-4 pt-3">{buttons}</div>
                </form>
              </PanelFrame>
            </PopupLayer>
          </>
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
