// Runs in the main process (see the top of main.ts): what a host's Update on the Hosts page
// (UpdateHostDialog.tsx, beside it) asks for through window.hosts (see preload.ts) when the
// host's host server updates itself: having it do so (see HostServerUpdate). The container on
// the local machine is updated by the setup that starts it, which HostSetupSteps.main.ts
// answers for.
import { Bridge } from '../../../../lib/bridge/bridge.main.ts';
import { HostConnections } from '../../../../lib/host-connections/hostConnections.main.ts';
import { HostServerUpdate } from './lib/hostServerUpdate.main.ts';

Bridge.handle('hosts:update', (_event, id) => {
  const connection = HostConnections.of(id);
  return connection ? HostServerUpdate.install(connection) : { error: 'The app no longer has this host.' };
});
