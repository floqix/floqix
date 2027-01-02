import type { AppFolders } from '../../../../e2e/lib/app-folders/appFolders.ts';
import { HeldEvents } from '../../../../e2e/lib/held-events/heldEvents.ts';
import { CommandRan } from '../../../../e2e/lib/held-events/outside-events/commandRan.ts';
import { Turn } from '../../../../e2e/lib/turn.ts';
import { Scene } from './scene.ts';

// A container as it's added on another machine, with a folder of that machine mounted in it, down
// to a project that works in the folder.
export class MountedFolderScene extends Scene {
  readonly name = 'mounted-folder';

  // The folder on the machine, and where the container has it.
  private static readonly FOLDER = '/srv/orders';
  private static readonly IN_CONTAINER = '/home/claude/mount';
  // A ring around the folder to mount, down to what's said under it.
  private static readonly FOLDER_FIELD = {
    ring: [{ selector: '[role="dialog"] label', name: 'Folder to mount' }, { selector: '[role="dialog"] input', name: 'Absolute path on the host' }, { selector: '[role="dialog"] p[id$="-note"]' }],
    ringGap: Scene.FIELDS_RING_GAP,
  };

  protected async play(folders: AppFolders) {
    folders.sessions({ tabs: [{ id: 1, title: 'Accept gift cards', projectId: 1, renamed: true }], selectedId: 1, nextId: 2, projects: [{ id: 1, name: 'shop', path: folders.folder('shop'), open: true }], nextProjectId: 2 });
    const events = new HeldEvents(folders, [new CommandRan()]);
    const app = await Scene.startApp(folders, { args: events.args, claude: [new Turn().reply('Done.').lines] }, 1000, 900);
    await app.click({ name: 'New project' });
    await app.click(Scene.dialogButton('Add a container or host'));
    await app.click(Scene.dialogButton('Container'));
    await app.find({ selector: 'code', pattern: /docker run/ });
    await app.click(Scene.dialogButton('Advanced'));
    await app.click({ selector: 'input', name: 'Absolute path on the host' });
    await app.type(MountedFolderScene.FOLDER);
    await app.click({ selector: 'input', name: 'Hostname or IP address' });
    await app.type('docker-1');
    await app.find({ name: 'Found' });
    await this.dialogPicture(app, 'container-mount-folder', { of: [...Scene.DIALOG_HEADER, ...Scene.setupStep(1)], ...MountedFolderScene.FOLDER_FIELD });
    events.happen(new CommandRan());
    await app.click({ selector: 'button:enabled', name: 'Sign in with your browser' });
    await app.click({ selector: '[role="dialog"] button:enabled', name: 'New project on docker-1' });
    await app.click({ name: 'My project' });
    await app.type('orders');
    await app.press('Tab');
    await app.press('a', { ctrl: true });
    await app.type(MountedFolderScene.IN_CONTAINER);
    await this.dialogPicture(app, 'container-mount-project', Scene.PROJECT_FIELDS);
  }
}
