// Runs in the main process (see the top of main.ts): what Add a container beside it
// (AddHostStep.tsx), a step of the New project popup, asks for through window.hosts (see
// preload.ts): the app's own SSH public key, for the command that lets it in to a
// container on another computer (see AppKey); and setting a container up, which goes on by
// itself here, telling the page where it has got to, on this computer (LocalSetup) or on
// another (RemoteSetup). In an app started with --mock-hosts, which runs neither docker
// nor ssh (see PretendHosts), stand-ins for them do.
import { app } from 'electron';
import { Bridge } from '../../../../../../../../lib/bridge/bridge.main.ts';
import { AppKey } from '../../../../../../../../lib/appKey.main.ts';
import { PretendHosts } from '../../../../../../../../lib/pretendHosts.main.ts';
import { Docker } from '../../../../../../../../lib/docker/docker.main.ts';
import { ContainerProblems } from './lib/containerProblems.main.ts';
import { LocalSetup } from './lib/local-setup/localSetup.main.ts';
import { PretendDocker } from './lib/pretendDocker.main.ts';
import { PretendRemoteHost } from './lib/pretendRemoteHost.main.ts';
import { RemoteHost } from './lib/remote-setup/remoteHost.main.ts';
import { RemoteSetup } from './lib/remote-setup/remoteSetup.main.ts';
import { SetupUnderWay } from './lib/setupUnderWay.main.ts';

// The app's public key, made the first time it's asked for, or what kept it from being
// made.
Bridge.handle('hosts:app-key', async () => {
  try {
    return { key: await AppKey.publicKey(app.getPath('userData')) };
  } catch (error) {
    const { what, fix } = ContainerProblems.ofKey(error);
    return { error: `${what} ${fix}` };
  }
});

// Gets the container running on this computer, in place of any setup under way.
Bridge.handle('hosts:start-local-setup', (event, name) => {
  if (typeof name !== 'string') return;
  const docker = PretendHosts.ON ? new PretendDocker() : new Docker();
  SetupUnderWay.start(name, new LocalSetup(docker, (state) => Bridge.send(event.sender, 'hosts:local-setup', name, state)), event.sender);
});

// Waits for the container on another computer, and pairs with it, in place of any setup
// under way. What the page sends is checked as it can't be trusted: the address, the port
// and the code each have to be one.
Bridge.handle('hosts:start-remote-setup', (event, name, sent) => {
  const request = RemoteHost.requestOf(sent);
  if (typeof name !== 'string' || !request) return;
  const host = PretendHosts.ON ? new PretendRemoteHost(request) : new RemoteHost(request, app.getPath('userData'));
  SetupUnderWay.start(name, new RemoteSetup(host, (state) => Bridge.send(event.sender, 'hosts:remote-setup', name, state)), event.sender);
});

// Stops a setup, as when you close the popup or go back.
Bridge.handle('hosts:stop-setup', (_event, name) => {
  if (typeof name === 'string') SetupUnderWay.stop(name);
});
