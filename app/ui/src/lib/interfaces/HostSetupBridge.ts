import type { LocalSetupState, PairingRequest, RemoteSetupState, Unsubscribe } from '../bridge.ts';

// What the steps that set a host up ask of the main process (see HostSetupRun): getting the
// container running on the local machine, or waiting for the host server on a host and
// pairing with it, stopping either, and hearing where each has got to. It's part of
// window.hosts (see HostsBridge).
export interface HostSetupBridge {
  // Gets the container running on the local machine, in place of any setup under way,
  // telling where it has got to under the name setup.
  startLocalSetup(setup: string): Promise<void>;
  // Waits for the host server on the host that request names, in a container there or on the
  // host itself, and pairs with it, in place of any setup under way, telling where it has got
  // to under the name setup.
  startRemoteSetup(setup: string, request: PairingRequest): Promise<void>;
  // Stops the setup named setup, if it's under way.
  stopSetup(setup: string): Promise<void>;
  // Calls listener with a setup's name and where it has got to, each time it moves on.
  onLocalSetup(listener: (setup: string, state: LocalSetupState) => void): Unsubscribe;
  onRemoteSetup(listener: (setup: string, state: RemoteSetupState) => void): Unsubscribe;
}
