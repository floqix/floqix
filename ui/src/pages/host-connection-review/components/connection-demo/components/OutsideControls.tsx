import type { ChangeEvent } from 'react';
import { DIALOG_BUTTONS_SMALL } from '@/components/common/dialog/Dialog';
import { MockConnection } from '@/pages/host-connection-review/lib/mockConnection';

// What happens outside the app in a demo, for you to make happen, in the order the option
// has it: entering an example address, running the command on the host, whose terminal shows
// what it prints, and whether the host answers; and starting over.
interface OutsideControlsProps {
  connection: MockConnection;
  commandFirst: boolean;
}

export function OutsideControls({ connection, commandFirst }: OutsideControlsProps) {
  const { address, commandRan, responds } = connection.view();

  function handleEnterAddress() {
    connection.setAddress(MockConnection.ADDRESS);
  }

  function handleRunCommand() {
    connection.runCommand();
  }

  function handleRespondsChange(event: ChangeEvent<HTMLInputElement>) {
    connection.setResponds(!event.target.checked);
  }

  function handleStartOver() {
    connection.startOver();
  }

  const enterAddress = (
    <button key="address" type="button" disabled={address !== ''} onClick={handleEnterAddress} className={DIALOG_BUTTONS_SMALL.secondary}>
      Enter an address
    </button>
  );
  const runCommand = (
    <button key="command" type="button" disabled={commandRan} onClick={handleRunCommand} className={DIALOG_BUTTONS_SMALL.secondary}>
      Run the command on the host
    </button>
  );

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-col gap-1">
        <p className="text-control font-semibold">Try it</p>
        <p className="text-small-relaxed text-muted-foreground">These stand for what you do, and for the host. They aren't part of the design.</p>
      </div>
      <div className="flex flex-col gap-2">{commandFirst ? [runCommand, enterAddress] : [enterAddress, runCommand]}</div>
      <label className="flex items-center gap-2 text-small">
        <input type="checkbox" checked={!responds} onChange={handleRespondsChange} />
        The host doesn't answer
      </label>
      <pre className="m-0 min-h-[5lh] rounded-lg border border-border bg-card px-3 py-2 font-mono text-small-relaxed whitespace-pre-wrap text-muted-foreground [overflow-wrap:anywhere]">
        {commandRan ? `$ echo 0011… | sudo sh -c …\nDone. Go back to Floqix.${commandFirst ? `\nEnter one of these there:\n  ${MockConnection.ADDRESS}\n  192.0.2.17` : ' It connects by itself.'}` : '$'}
      </pre>
      <button type="button" onClick={handleStartOver} className={DIALOG_BUTTONS_SMALL.secondary}>
        Start over
      </button>
    </div>
  );
}
