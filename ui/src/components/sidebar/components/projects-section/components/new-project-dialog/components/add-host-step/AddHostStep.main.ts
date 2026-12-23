// Runs in the main process (see the top of main.ts): what Add a container beside it
// (AddHostStep.tsx), a step of the New project popup, asks for through window.hosts (see
// preload.ts): the app's own SSH public key, for the snippets that let it in to a host
// (see AppKey), checking that the app can reach a host (see HostCheck), and pairing with a
// new one (see HostPairing), a step at a time.
import { app } from 'electron';
import { Bridge } from '../../../../../../../../lib/bridge/bridge.main.ts';
import { AppKey } from '../../../../../../../../lib/appKey.main.ts';
import { PretendHosts } from '../../../../../../../../lib/pretend-hosts/pretendHosts.main.ts';
import { HostCheck } from './lib/host-check/hostCheck.main.ts';
import { HostPairing } from './lib/host-pairing/hostPairing.main.ts';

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
// can't be trusted: HostCheck reads the line again. In an app started with --mock-hosts,
// every step passes after a moment, without running docker or ssh (HostCheck.pretend),
// and the host answers from then on (see PretendHosts).
Bridge.handle('hosts:check-step', (_event, check, line, step) => {
  if (typeof check !== 'string' || typeof line !== 'string' || !Number.isInteger(step)) {
    return { what: "The check didn't start.", fix: 'Try again.' };
  }
  if (!PretendHosts.ON) return HostCheck.step(check, line, step, app.getPath('userData'));
  PretendHosts.reached(line);
  return HostCheck.pretend(check);
});

// Runs a step of pairing with a new host (see HostPairing), and resolves with what went
// wrong, or null once it has passed. What the page sends is checked as it can't be
// trusted: the request's address, port and code each have to be one. In an app started
// with --mock-hosts, every step passes after a moment, without running ssh
// (HostCheck.pretend).
Bridge.handle('hosts:pair-step', (_event, check, request, step) => {
  const pairing = HostPairing.requestOf(request);
  if (typeof check !== 'string' || !pairing || !Number.isInteger(step)) {
    return { what: "The check didn't start.", fix: 'Check the address and the port, then try again.' };
  }
  return PretendHosts.ON ? HostCheck.pretend(check) : HostPairing.step(check, pairing, step, app.getPath('userData'));
});

// The line that reaches the host a check paired with, with the key the app now trusts
// there. In an app started with --mock-hosts, it's a pretend one's (see
// HostPairing.pretendLine), and the host answers from then on (see PretendHosts).
Bridge.handle('hosts:paired-line', (_event, check, request) => {
  const pairing = HostPairing.requestOf(request);
  if (typeof check !== 'string' || !pairing) return null;
  if (!PretendHosts.ON) return HostPairing.pairedLine(check);
  const line = HostPairing.pretendLine(pairing);
  PretendHosts.reached(line);
  return line;
});

// Ends the step under way of a check, when you stop it or close the popup.
Bridge.handle('hosts:stop-check', (_event, check) => {
  if (typeof check === 'string') HostCheck.stop(check);
});
