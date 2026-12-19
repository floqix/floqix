import type { FormEvent } from 'react';
import { DIALOG_BUTTONS } from '@/components/common/dialog/Dialog';
import { AddHostDemo } from '../../lib/addHostDemo';
import { ConnectionCheck } from '../../lib/connectionCheck';
import { AddHostFields } from '../AddHostFields';
import { DemoBar } from '../DemoBar';
import { DemoWindow } from '../DemoWindow';
import { LandedHostRow } from '../LandedHostRow';
import { MiniSidebar } from '../MiniSidebar';
import { NewProjectPanel } from '../NewProjectPanel';
import { PanelFrame } from '../PanelFrame';
import { PopupLayer } from '../PopupLayer';
import { AddHostButtonLabel } from './components/AddHostButtonLabel';

// How long the popup says the host is connected before both popups close, in ms.
const HOLD_MS = 650;

// Option A: the check on the button. Add host, or Enter in the field, turns the button
// into a spinner and Connecting…, right where it was pressed, while the fields stay as
// they were but take no input, and beside the buttons a line says each step as it comes,
// with Still trying. once one takes long. Cancel turns into Stop, which ends the check
// and leaves the popup as it was. Once the host answers, the button says Connected, with
// a check, for a moment; then both popups close and the host's row comes into the
// sidebar, lit up, with focus on it, where Enter opens New project on the host. When the
// host doesn't answer, the button says Try again, and the line beside it what went wrong,
// in red, and what to do. Cancel, the ✕ or Escape start the demo over, as closing the
// popup and opening it again would.
export function ButtonDemo() {
  const demo = AddHostDemo.useAddHostDemo(HOLD_MS);
  const { check, stage } = demo;
  const busy = check.phase === 'checking' || check.phase === 'connected';
  const closing = stage === 'closing';

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!busy) demo.submit();
  }

  function handleCancel() {
    if (check.phase === 'checking') demo.stop();
    else demo.startOver();
  }

  let label: 'add' | 'connecting' | 'connected' | 'retry' = 'add';
  if (check.phase === 'checking') label = 'connecting';
  else if (check.phase === 'connected') label = 'connected';
  else if (check.phase === 'failed') label = 'retry';

  let status = null;
  if (check.phase === 'checking') {
    status = (
      <p key={`step-${check.step}`} className="animate-in fade-in-0 text-small-relaxed text-muted-foreground duration-150 motion-reduce:animate-none">
        {ConnectionCheck.doing(check.step, demo.checked)}
        {check.slow && ' Still trying.'}
      </p>
    );
  } else if (check.phase === 'connected') {
    status = <p className="text-small-relaxed text-muted-foreground">Connected to {demo.checked}.</p>;
  } else if (check.phase === 'failed') {
    status = (
      <p className="animate-in fade-in-0 text-small-relaxed duration-150 motion-reduce:animate-none">
        <span className="text-destructive">{demo.failure.what}</span> <span className="text-muted-foreground">{demo.failure.fix}</span>
      </p>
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
                title="Add a host"
                description="A computer that runs the app's container, for your projects' sessions."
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
                  <div className="flex shrink-0 items-center gap-3 p-4 pt-3">
                    <div role="status" className="min-w-0 flex-1 pl-1">
                      {status}
                    </div>
                    <div className="flex shrink-0 items-center gap-2">
                      <button type="button" onClick={handleCancel} disabled={check.phase === 'connected'} className={DIALOG_BUTTONS.secondary}>
                        {check.phase === 'checking' ? 'Stop' : 'Cancel'}
                      </button>
                      <button type="submit" aria-disabled={busy} className={DIALOG_BUTTONS.primary}>
                        <AddHostButtonLabel shown={label} />
                      </button>
                    </div>
                  </div>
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
