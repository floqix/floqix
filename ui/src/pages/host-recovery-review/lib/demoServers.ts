import { useState } from 'react';
import type { SetupBridge } from '@/components/sidebar/components/projects-section/components/new-project-dialog/components/add-host-step/lib/host-setup-run/hostSetupRun';
import type { LocalSetupState, PairingRequest, RemoteSetupState } from '@/lib/bridge';
import { HostLine } from '@/lib/hostLine';
import { DemoHosts } from './demoHosts';

// What the main process does for a setup (see SetupBridge), as the demo has it, with no Docker
// and no host to reach. A host server that runs is connected to by itself, as Reconnect is to do
// with the key it has authorized already. One that has stopped takes its command, which counts as
// run a moment after it's copied (runCommand), but for the container on the local machine, which
// the app starts itself.
export class DemoServers implements SetupBridge {
  // How long each thing takes, in ms.
  private static readonly LOOK_MS = 500;
  private static readonly CONNECT_MS = 800;
  private static readonly START_MS = 1200;
  private static readonly COMMAND_MS = 4000;

  // The names of the hosts whose host server runs.
  private readonly running = new Set(DemoHosts.ALL.filter((host) => host.fault !== 'stopped').map((host) => host.name));
  // The setup under way, by the name it was started with.
  private underWay: string | undefined;
  private tellLocal: ((setup: string, state: LocalSetupState) => void) | undefined;
  private tellRemote: ((setup: string, state: RemoteSetupState) => void) | undefined;

  // The servers of the demo that calls it, made once for it.
  static useDemoServers() {
    const [servers] = useState(() => new DemoServers());
    return servers;
  }

  async startLocalSetup(setup: string) {
    this.underWay = setup;
    this.tellLocal?.(setup, { step: 'docker' });
    if (!(await this.stillAfter(DemoServers.LOOK_MS, setup))) return;
    this.tellLocal?.(setup, { step: 'start' });
    if (!(await this.stillAfter(DemoServers.START_MS, setup))) return;
    this.tellLocal?.(setup, { step: 'connected', reach: HostLine.LOCAL_MACHINE });
  }

  async startRemoteSetup(setup: string, { address, port }: PairingRequest) {
    this.underWay = setup;
    while (await this.stillAfter(DemoServers.LOOK_MS, setup)) {
      if (this.answers(address, port)) return this.connect(setup, address);
      this.tellRemote?.(setup, { step: 'look', found: DemoHosts.at(address) ? 'port-closed' : 'unresolved' });
    }
  }

  async stopSetup(setup: string) {
    if (this.underWay === setup) this.underWay = undefined;
  }

  onLocalSetup(listener: (setup: string, state: LocalSetupState) => void) {
    this.tellLocal = listener;
    return () => {
      this.tellLocal = undefined;
    };
  }

  onRemoteSetup(listener: (setup: string, state: RemoteSetupState) => void) {
    this.tellRemote = listener;
    return () => {
      this.tellRemote = undefined;
    };
  }

  // You've copied the command of the host named name, which counts as run there in a moment.
  runCommand(name: string) {
    setTimeout(() => this.running.add(name), DemoServers.COMMAND_MS);
  }

  private async connect(setup: string, address: string) {
    this.tellRemote?.(setup, { step: 'pair' });
    if (await this.stillAfter(DemoServers.CONNECT_MS, setup)) this.tellRemote?.(setup, { step: 'connected', reach: address, user: 'dev' });
  }

  private answers(address: string, port: number) {
    return port === HostLine.DEFAULT_PORT && this.running.has(address.toLowerCase());
  }

  // Waits ms, and says whether the setup named setup is still under way then.
  private async stillAfter(ms: number, setup: string) {
    await new Promise((resolve) => setTimeout(resolve, ms));
    return this.underWay === setup;
  }
}
