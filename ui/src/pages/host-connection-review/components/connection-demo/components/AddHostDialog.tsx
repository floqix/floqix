import type { ComponentType } from 'react';
import { ArrowLeft, X } from '@mynaui/icons-react';
import { DIALOG_BUTTONS } from '@/components/common/dialog/Dialog';
import { SetupChapters } from '@/components/sidebar/components/projects-section/components/new-project-dialog/components/add-linux-host-step/components/setup-chapters/SetupChapters';
import { HostSetupStatus } from '@/components/sidebar/components/projects-section/components/new-project-dialog/components/add-linux-host-step/lib/hostSetupStatus';
import { DemoCommand } from '@/pages/host-connection-review/lib/demoCommand';
import type { ConnectionStepsProps } from '@/pages/host-connection-review/lib/interfaces/ConnectionStepsProps';
import { MockSetupSteps } from '@/pages/host-connection-review/lib/mockSetupSteps';

// Add a host in a demo, drawn in place as the app's dialog draws it (Dialog): the option's
// steps until the app has connected, then today's three chapters of setting the host up. Its
// back arrow and ✕ are only drawn, and Back starts the demo over.
interface AddHostDialogProps extends ConnectionStepsProps {
  Steps: ComponentType<ConnectionStepsProps>;
}

export function AddHostDialog({ connection, Steps }: AddHostDialogProps) {
  const { address, port, setupSeconds } = connection.view();
  const host = { address: address.trim(), port: Number(port) };
  const steps = setupSeconds === null ? null : MockSetupSteps.at(setupSeconds);
  const ready = steps !== null && HostSetupStatus.isReady(steps);

  function handleStartOver() {
    connection.startOver();
  }

  // Nothing in the mock setup fails, so there's nothing to try again.
  function handleNothing() {}

  return (
    <div className="mx-auto flex min-h-[500px] max-w-[560px] flex-col overflow-hidden rounded-[10px] border border-border-overlay bg-popover text-foreground shadow-popover">
      <div className="relative flex flex-col gap-1 p-5 pr-12">
        <div className="flex items-center gap-2">
          <ArrowLeft size={16} aria-hidden="true" className="text-muted-foreground" />
          <p className="text-body font-semibold">Add a host</p>
        </div>
        <p className="text-control text-muted-foreground">A Linux host you reach over SSH, where Claude runs as you, with its own tools and files.</p>
        <X size={16} aria-hidden="true" className="absolute top-5 right-5 text-muted-foreground" />
      </div>
      <div className="flex-1 px-5 pt-1 pb-2">
        {steps ? (
          <SetupChapters steps={steps} host={host} hostId={undefined} accessCommand={DemoCommand.TEXT} onRetry={handleNothing} />
        ) : (
          <Steps connection={connection} />
        )}
      </div>
      <div className="flex items-center gap-3 p-4 pt-3">
        <p className="min-w-0 flex-1 pl-1 text-small-relaxed text-muted-foreground">{steps && HostSetupStatus.line(steps, host)}</p>
        <button type="button" onClick={handleStartOver} className={ready ? DIALOG_BUTTONS.primary : DIALOG_BUTTONS.secondary}>
          {ready && `New project on ${host.address}`}
          {!ready && (steps ? 'Stop' : 'Back')}
        </button>
      </div>
    </div>
  );
}
