// Runs in the main process (see the top of main.ts): what the Add a host popup beside it
// (AddHostDialog.tsx) asks for through window.hosts (see preload.ts): checking that the
// app can reach a host, a step at a time (see HostCheck).
import { app } from 'electron';
import { Bridge } from '../../../../../../../../lib/bridge.main.ts';
import { HostCheck } from './lib/hostCheck.main.ts';

// --mock-hosts has every step of a check pass after a moment, as for a host that answers,
// without running ssh (HostCheck.pretend), for trying and checking what comes once a host
// is reached, which few computers can show yet, as --mock-claude stands in for claude
// (see ClaudeInput.main.ts).
const MOCK_HOSTS = app.commandLine.hasSwitch('mock-hosts');

// Runs a step of a check, and resolves with what went wrong, or null once it has passed.
// What the page sends is checked as it can't be trusted: HostCheck checks the address.
Bridge.handle('hosts:check-step', (_event, check, address, step) => {
  if (typeof check !== 'string' || typeof address !== 'string' || !Number.isInteger(step)) {
    return { what: "The check didn't start.", fix: 'Try again.' };
  }
  return MOCK_HOSTS ? HostCheck.pretend(check) : HostCheck.step(check, address, step);
});

// Ends the step under way of a check, when you stop it or close the popup.
Bridge.handle('hosts:stop-check', (_event, check) => {
  if (typeof check === 'string') HostCheck.stop(check);
});
