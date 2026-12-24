import type { LocalSetupState, PairingRequest, RemoteSetupState } from '../../../../../../../../../../lib/bridge.ts';
import type { SetupBridge } from './containerSetupRun.ts';

// The main process, as containerSetupRun.test.ts has a ContainerSetupRun ask it for setups:
// it runs none, but records what it's asked for, and tells the run where a setup has got to
// when the test says so.
export class RecordingSetupBridge implements SetupBridge {
  // The setups it was asked to start, in order: of the container on the local machine, or
  // of the one on the remote host that a request names.
  readonly started: ('local' | PairingRequest)[] = [];
  // The setups it was asked to stop, each by its index in started.
  readonly stopped: number[] = [];

  // The name each setup was started with, in the same order, and what follows them.
  private readonly names: string[] = [];
  private onLocal: ((name: string, state: LocalSetupState) => void) | undefined;
  private onRemote: ((name: string, state: RemoteSetupState) => void) | undefined;

  async startLocalSetup(name: string) {
    this.names.push(name);
    this.started.push('local');
  }

  async startRemoteSetup(name: string, request: PairingRequest) {
    this.names.push(name);
    this.started.push(request);
  }

  async stopSetup(name: string) {
    this.stopped.push(this.names.indexOf(name));
  }

  onLocalSetup(listener: (name: string, state: LocalSetupState) => void) {
    this.onLocal = listener;
    return () => {
      this.onLocal = undefined;
    };
  }

  onRemoteSetup(listener: (name: string, state: RemoteSetupState) => void) {
    this.onRemote = listener;
    return () => {
      this.onRemote = undefined;
    };
  }

  // Says that the setup at index in started, on the local machine or on a remote host, has
  // got to state.
  tellLocal(index: number, state: LocalSetupState) {
    this.onLocal?.(this.names[index] ?? '', state);
  }

  tellRemote(index: number, state: RemoteSetupState) {
    this.onRemote?.(this.names[index] ?? '', state);
  }
}
