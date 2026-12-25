// Runs in the main process (see the top of main.ts): what Add a host beside it
// (AddLinuxHostStep.tsx), a step of the New project dialog, asks for through window.hosts (see
// preload.ts): setting up a Linux host (LinuxSetup), which goes on by itself here, over SSH,
// telling the page where it has got to; trying to log in, once the app's command may have run
// there; running the step that failed again; and stopping. In
// an app started with --mock-hosts, which runs no ssh (see MockHosts), it sets up a mock
// host.
import { app } from 'electron';
import { Bridge } from '../../../../../../../../lib/bridge/bridge.main.ts';
import { MockHosts } from '../../../../../../../../lib/mockHosts.main.ts';
import { PairingRequests } from '../../lib/pairingRequests.main.ts';
import { HostFiles } from './lib/hostFiles.main.ts';
import { LinuxSetup } from './lib/linux-setup/linuxSetup.main.ts';
import { LoginPace } from './lib/linux-setup/loginPace.main.ts';
import { MockSshHost } from './lib/mockSshHost.main.ts';
import { SshHost } from './lib/sshHost.main.ts';

// The setup under way, by the ID the page gave it. There's one at a time, as one dialog asks
// for them.
let underWay: { id: string; setup: LinuxSetup } | undefined;

// Stops the setup under way when the page goes, as when it reloads, as its dialog goes with it.
function stopWithPage({ isMainFrame, isSameDocument }: { isMainFrame: boolean; isSameDocument: boolean }) {
  if (isMainFrame && !isSameDocument) underWay?.setup.stop();
}

// Sets a host up, in place of any setup under way. What the page sends is checked, as it can't
// be trusted.
Bridge.handle('hosts:start-linux-setup', (event, setupId, sent) => {
  const request = PairingRequests.read(sent);
  if (typeof setupId !== 'string' || !request) return;
  const host = MockHosts.ON ? new MockSshHost(request) : new SshHost(request, app.getPath('userData'));
  const files = new HostFiles(HostFiles.folderOf(app.getAppPath()));
  const setup = new LinuxSetup(request, host, files, LoginPace.of(request), (state) => Bridge.send(event.sender, 'hosts:linux-setup', setupId, state));
  underWay?.setup.stop();
  underWay = { id: setupId, setup };
  // Once for each page, however many setups it starts.
  event.sender.off('did-start-navigation', stopWithPage).on('did-start-navigation', stopWithPage);
  void setup.run();
});

Bridge.handle('hosts:retry-linux-setup', (_event, setupId) => {
  if (underWay?.id === setupId) void underWay.setup.retry();
});

Bridge.handle('hosts:linux-command-may-have-run', (_event, setupId, timing) => {
  if (underWay?.id === setupId && (timing === 'soon' || timing === 'now')) underWay.setup.commandMayHaveRun(timing);
});

// Stops a setup, as when you change the address, press Stop or close the dialog.
Bridge.handle('hosts:stop-linux-setup', (_event, setupId) => {
  if (underWay?.id === setupId) underWay.setup.stop();
});
