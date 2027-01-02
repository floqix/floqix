// Runs in the main process (see the top of main.ts): what the steps that set a container or an
// SSH host up (HostSetupSteps.tsx, beside it) ask for through window.hosts (see preload.ts):
// the app's own SSH public key, for the command that authorizes it on a host; setting a host
// up, which goes on by itself, telling the page where it has got to; and updating the container
// on the local machine, which the Hosts page's Update asks for, and which tells the same.
import type { AppKeyResult, LocalSetupState, RemoteSetupState } from '../../lib/bridge.ts';
import { Bridge } from '../../lib/bridge/bridge.main.ts';
import { LocalContainerProvider } from '../../lib/local-container/localContainerProvider.main.ts';
import { SetupProblems } from '../../lib/setupProblems.main.ts';
import { SshClientProvider } from '../../lib/ssh-client/sshClientProvider.main.ts';
import { LocalSetupRequests } from './lib/localSetupRequests.main.ts';
import { PairingRequests } from './lib/pairingRequests.main.ts';
import { RemoteHostProvider } from './lib/remote-host/remoteHostProvider.main.ts';
import { SetupRuns } from './lib/setupRuns.main.ts';

// The app's public key, generated the first time it's asked for, or what kept it from being
// generated.
Bridge.handle('hosts:app-key', async (): Promise<AppKeyResult> => {
  try {
    return { key: await SshClientProvider.get().publicKey() };
  } catch (error) {
    const { what, fix } = SetupProblems.ofKey(error);
    return { error: `${what} ${fix}` };
  }
});

// Gets the container running on the local machine, as the page asks, unless what it sent asks
// for nothing that can be.
Bridge.handle('hosts:start-local-setup', (event, name, sent) => {
  const request = LocalSetupRequests.read(sent);
  if (typeof name !== 'string' || !request) return;
  const tell = (state: LocalSetupState) => Bridge.send(event.sender, 'hosts:local-setup', name, state);
  SetupRuns.start(name, event.sender, tell, (run) => LocalContainerProvider.get().setUp(run, request));
});

// Updates the container on the local machine, telling where that has got to as setting it up
// does (see UpdateHostDialog on the Hosts page).
Bridge.handle('hosts:start-local-update', (event, name) => {
  if (typeof name !== 'string') return;
  const tell = (state: LocalSetupState) => Bridge.send(event.sender, 'hosts:local-setup', name, state);
  SetupRuns.start(name, event.sender, tell, (run) => LocalContainerProvider.get().update(run));
});

// Waits for the host server on a remote host, and pairs with it, unless what the page sent
// doesn't say which host.
Bridge.handle('hosts:start-remote-setup', (event, name, sent) => {
  const request = PairingRequests.read(sent);
  if (typeof name !== 'string' || !request) return;
  const tell = (state: RemoteSetupState) => Bridge.send(event.sender, 'hosts:remote-setup', name, state);
  SetupRuns.start(name, event.sender, tell, (run) => RemoteHostProvider.get(request).setUp(run));
});

// Stops a setup, as when you close the dialog or go back.
Bridge.handle('hosts:stop-setup', (_event, name) => {
  if (typeof name === 'string') SetupRuns.stop(name);
});
