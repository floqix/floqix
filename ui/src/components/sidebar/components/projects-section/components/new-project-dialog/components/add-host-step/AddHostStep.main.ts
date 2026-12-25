// Runs in the main process (see the top of main.ts): what Add a container and Add a host
// beside it (AddHostStep.tsx), a step of the New project dialog, ask for through window.hosts
// (see preload.ts): the app's own SSH public key, for the command that authorizes it on a host
// (see AppKey); and setting a host up, which goes on by itself here, telling the page where it
// has got to: a container on the local machine (LocalSetup), or what the command starts on a
// remote host (RemoteSetup); and updating the container on the local machine, which the
// Hosts page's Update asks for, with the same setup. In an app started with --mock-hosts, which runs neither docker
// nor ssh (see MockHosts), mocks of them do.
import { app } from 'electron';
import { Bridge } from '../../../../../../../../lib/bridge/bridge.main.ts';
import { AppKey } from '../../../../../../../../lib/appKey.main.ts';
import { MockHosts } from '../../../../../../../../lib/mockHosts.main.ts';
import { Docker } from '../../../../../../../../lib/docker/docker.main.ts';
import { PairingRequests } from './lib/pairingRequests.main.ts';
import { SetupProblems } from './lib/setupProblems.main.ts';
import { LocalSetup } from './lib/local-setup/localSetup.main.ts';
import { MockDocker } from './lib/mockDocker.main.ts';
import { MockRemoteHost } from './lib/mockRemoteHost.main.ts';
import { RemoteHost } from './lib/remote-setup/remoteHost.main.ts';
import { RemoteSetup } from './lib/remote-setup/remoteSetup.main.ts';
import { SetupUnderWay } from './lib/setupUnderWay.main.ts';

// The app's public key, generated the first time it's asked for, or what kept it from
// being generated.
Bridge.handle('hosts:app-key', async () => {
  try {
    return { key: await AppKey.publicKey(app.getPath('userData')) };
  } catch (error) {
    const { what, fix } = SetupProblems.ofKey(error);
    return { error: `${what} ${fix}` };
  }
});

// Gets the container running on the local machine, in place of any setup under way.
Bridge.handle('hosts:start-local-setup', (event, name) => {
  if (typeof name !== 'string') return;
  const docker = MockHosts.ON ? new MockDocker() : new Docker();
  SetupUnderWay.start(name, new LocalSetup(docker, (state) => Bridge.send(event.sender, 'hosts:local-setup', name, state)), event.sender);
});

// Updates the container on the local machine, which the app recreates from the latest image,
// in place of any setup under way, telling where it has got to as a setup does (see
// UpdateHostDialog on the Hosts page).
Bridge.handle('hosts:start-local-update', (event, name) => {
  if (typeof name !== 'string') return;
  const docker = MockHosts.ON ? new MockDocker() : new Docker();
  SetupUnderWay.start(name, new LocalSetup(docker, (state) => Bridge.send(event.sender, 'hosts:local-setup', name, state), true), event.sender);
});

// Waits for the host server on a remote host, and pairs with it, in place of any setup under
// way. What the page sends is checked as it can't be trusted: the kind of host, the address,
// the port and the code each have to be one.
Bridge.handle('hosts:start-remote-setup', (event, name, sent) => {
  const request = PairingRequests.read(sent);
  if (typeof name !== 'string' || !request) return;
  const host = MockHosts.ON ? new MockRemoteHost(request) : new RemoteHost(request, app.getPath('userData'));
  SetupUnderWay.start(name, new RemoteSetup(request.kind, host, (state) => Bridge.send(event.sender, 'hosts:remote-setup', name, state)), event.sender);
});

// Stops a setup, as when you close the dialog or go back.
Bridge.handle('hosts:stop-setup', (_event, name) => {
  if (typeof name === 'string') SetupUnderWay.stop(name);
});
