import type { HostsBridge } from '../../../../lib/bridge.ts';

// What a HostSetupRun asks of the main process, which is window.hosts in the app (see
// HostsBridge): to start a setup of the container on the local machine or of a remote host,
// to stop one, and to say where each has got to.
export interface SetupBridge {
  startLocalSetup: HostsBridge['startLocalSetup'];
  startRemoteSetup: HostsBridge['startRemoteSetup'];
  stopSetup: HostsBridge['stopSetup'];
  onLocalSetup: HostsBridge['onLocalSetup'];
  onRemoteSetup: HostsBridge['onRemoteSetup'];
}
