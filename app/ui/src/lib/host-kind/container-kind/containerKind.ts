import type { CommandSystem } from '../../command-system/commandSystem.ts';
import { CommandSystems } from '../../command-system/commandSystems.ts';
import { ContainerCommand } from './containerCommand.ts';
import { HostKind } from '../hostKind.ts';

// The app's container, on a host or on the local machine (see HostKind).
export class ContainerKind extends HostKind {
  readonly text = 'container';
  readonly noun = 'container';
  readonly expected = 'the one you started';
  readonly download = 'about 130 MB';
  readonly systems = CommandSystems.ALL;
  // Docker publishes any port.
  readonly lowestPort = 1;

  command(appKey: string, code: string, port: number, system: CommandSystem, mount?: string) {
    return ContainerCommand.of(system, appKey, code, port, mount);
  }

  // Whether the command can have the host's folder at path in it, to mount in the container. On
  // the local machine, where the app starts the container itself, any folder will do.
  commandCanMount(path: string) {
    return ContainerCommand.canMount(path);
  }
}
