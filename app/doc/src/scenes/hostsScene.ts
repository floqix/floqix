import type { AppFolders } from '../../../../e2e/lib/app-folders/appFolders.ts';
import { HeldEvents } from '../../../../e2e/lib/held-events/heldEvents.ts';
import { Turn } from '../../../../e2e/lib/turn.ts';
import { Scene } from './scene.ts';
import { Shop } from './shop.ts';

// The Hosts page, with the local machine, a container and an SSH host, and the SSH host's own
// page.
export class HostsScene extends Scene {
  readonly name = 'hosts';

  protected async play(folders: AppFolders) {
    Shop.open(folders, [
      { title: 'Accept gift cards', projectId: Shop.SHOP },
      { title: 'Retry lost payments', projectId: Shop.ORDERS },
      { title: 'Speed up reindexing', projectId: Shop.SEARCH },
    ]);
    const app = await Scene.startApp(folders, { args: new HeldEvents(folders, []).args, claude: [new Turn().reply('Done.').lines] }, Scene.PAGE_WINDOW_WIDTH, 690);
    await Shop.connect(app);
    await app.waitForCount({ name: 'Healthy' }, 3);
    await this.picture(app, 'hosts', { ...Scene.PANEL, height: 320 });
    await this.narrowPicture(app, 'hosts', 380);
    await app.resize(Scene.PAGE_WINDOW_WIDTH, 690);
    await app.click({ selector: 'td button', name: 'gpu-box' });
    await app.find({ name: 'Signed in as you@example.com' });
    await this.picture(app, 'host', { ...Scene.PANEL, height: 570 });
    await this.narrowPicture(app, 'host', 730);
  }
}
