// Runs in the main process (see the top of main.ts): what the Add a host popup beside it
// (AddHostDialog.tsx) asks for through window.hosts (see preload.ts): the app's own SSH
// public key, for the snippets that let it in to a host (see AppKey), and checking that
// the app can reach a host, a step at a time (see HostCheck).
import { app } from 'electron';
import { Bridge } from '../../../../../../../../lib/bridge/bridge.main.ts';
import { AppKey } from '../../../../../../../../lib/appKey.main.ts';
import { PretendHosts } from '../../../../../../../../lib/pretend-hosts/pretendHosts.main.ts';
import { HostCheck } from './lib/host-check/hostCheck.main.ts';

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

// Ends the step under way of a check, when you stop it or close the popup.
Bridge.handle('hosts:stop-check', (_event, check) => {
  if (typeof check === 'string') HostCheck.stop(check);
});
