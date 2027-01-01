import type { CommandSystem } from '@/lib/command-system/commandSystem';
import { ContainerImage } from '@/lib/containerImage';
import type { FolderMounts } from './folder-mounts/folderMounts';

// The command that a demo gives you to run on its remote host, as Add a container gives it, with
// Docker's own options that mount the folders you've chosen (see FolderMount). Its key and its
// pairing code are made up, and no SSH key has a … in it, so setup refuses the command before it
// changes anything, wherever somebody runs it.
export class DemoContainerCommand {
  private static readonly APP_KEY = 'ssh-ed25519 AAAA…demo floqix-app';
  private static readonly PAIRING_CODE = '0123456789abcdef0123456789abcdef';

  // The command for system (see CommandSystem), which has the container mount mounts.
  static of(system: CommandSystem, mounts: FolderMounts) {
    const options = ['-v /var/run/docker.sock:/var/run/docker.sock', ...mounts.options()].join(' ');
    return system.command(`docker run -i --rm --pull always -u root ${options} ${ContainerImage.NAME} setup "${DemoContainerCommand.APP_KEY}"`, DemoContainerCommand.PAIRING_CODE);
  }
}
