// Runs in the main process (see the top of main.ts): what the steps that set a container or an
// SSH host up (HostSetupSteps.tsx, beside it) ask for through window.hosts (see preload.ts):
// the app's own SSH public key, for the command that authorizes it on a host; setting a host
// up, which goes on by itself, telling the page where it has got to; and updating the container
// on the local machine, which the Hosts page's Update asks for, with the same setup.
// HostSetups does all of it.
import { Bridge } from '../../lib/bridge/bridge.main.ts';
import { HostSetups } from './lib/host-setups/hostSetups.main.ts';

Bridge.handle('hosts:app-key', () => HostSetups.appKey());

// Gets the container running on the local machine.
Bridge.handle('hosts:start-local-setup', (event, name) => {
  if (typeof name !== 'string') return;
  HostSetups.startLocal(name, event.sender, (state) => Bridge.send(event.sender, 'hosts:local-setup', name, state));
});

// Updates the container on the local machine, telling where it has got to as a setup does
// (see UpdateHostDialog on the Hosts page).
Bridge.handle('hosts:start-local-update', (event, name) => {
  if (typeof name !== 'string') return;
  HostSetups.updateLocal(name, event.sender, (state) => Bridge.send(event.sender, 'hosts:local-setup', name, state));
});

// Waits for the host server on a remote host, and pairs with it.
Bridge.handle('hosts:start-remote-setup', (event, name, sent) => {
  if (typeof name !== 'string') return;
  HostSetups.startRemote(name, sent, event.sender, (state) => Bridge.send(event.sender, 'hosts:remote-setup', name, state));
});

// Stops a setup, as when you close the dialog or go back.
Bridge.handle('hosts:stop-setup', (_event, name) => {
  if (typeof name === 'string') HostSetups.stop(name);
});
