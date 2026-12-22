// Runs in the main process (see the top of main.ts): what the Add a host popup beside it
// (AddHostDialog.tsx) asks for through window.hosts (see preload.ts): the app's own SSH
// public key, for the snippets that let it in to a host (see AppKey), checking that the
// app can reach a host (see HostCheck), and pairing with a new one (see HostPairing), a
// step at a time.
import { app } from 'electron';
import { Bridge } from '../../../../../../../../lib/bridge.main.ts';
import { AppKey } from './lib/appKey.main.ts';
import { HostCheck } from './lib/hostCheck.main.ts';
import { HostPairing } from './lib/hostPairing.main.ts';

// --mock-hosts has every step of a check pass after a moment, as for a host that answers,
// without running docker or ssh (HostCheck.pretend), for trying and checking what comes
// once a host is reached, which few computers can show yet, as --mock-claude stands in
// for claude (see ClaudeInput.main.ts).
const MOCK_HOSTS = app.commandLine.hasSwitch('mock-hosts');

// The app's public key, made the first time it's asked for, or what kept it from being
// made.
Bridge.handle('hosts:app-key', async () => {
  try {
    return { key: await AppKey.publicKey(app.getPath('userData')) };
  } catch (error) {
    const missing = error instanceof Error && 'code' in error && error.code === 'ENOENT';
    return { error: missing ? "This computer has no ssh-keygen: install OpenSSH's client." : `The app couldn't make its SSH key: ${String(error)}` };
  }
});

// Runs a step of a check of the host line says how to reach (see HostLine), and resolves
// with what went wrong, or null once it has passed. What the page sends is checked as it
// can't be trusted: HostCheck reads the line again.
Bridge.handle('hosts:check-step', (_event, check, line, step) => {
  if (typeof check !== 'string' || typeof line !== 'string' || !Number.isInteger(step)) {
    return { what: "The check didn't start.", fix: 'Try again.' };
  }
  return MOCK_HOSTS ? HostCheck.pretend(check) : HostCheck.step(check, line, step, app.getPath('userData'));
});

// Runs a step of pairing with a new host (see HostPairing), and resolves with what went
// wrong, or null once it has passed. What the page sends is checked as it can't be
// trusted: the request's address, port and code each have to be one.
Bridge.handle('hosts:pair-step', (_event, check, request, step) => {
  const pairing = HostPairing.requestOf(request);
  if (typeof check !== 'string' || !pairing || !Number.isInteger(step)) {
    return { what: "The check didn't start.", fix: 'Check the address and the port, then try again.' };
  }
  return MOCK_HOSTS ? HostCheck.pretend(check) : HostPairing.step(check, pairing, step, app.getPath('userData'));
});

// The line that reaches the host a check paired with, with the key the app now trusts
// there, or a pretend one's (see HostPairing.pretendLine) with --mock-hosts.
Bridge.handle('hosts:paired-line', (_event, check, request) => {
  const pairing = HostPairing.requestOf(request);
  if (typeof check !== 'string' || !pairing) return null;
  return MOCK_HOSTS ? HostPairing.pretendLine(pairing) : HostPairing.pairedLine(check);
});

// Ends the step under way of a check, when you stop it or close the popup.
Bridge.handle('hosts:stop-check', (_event, check) => {
  if (typeof check === 'string') HostCheck.stop(check);
});
