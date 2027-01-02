import { App } from '../../../../e2e/lib/app/app.ts';
import type { AppFolders } from '../../../../e2e/lib/app-folders/appFolders.ts';
import { HeldEvents } from '../../../../e2e/lib/held-events/heldEvents.ts';
import { Turn } from '../../../../e2e/lib/turn.ts';
import { Scene } from './scene.ts';
import { Shop } from './shop.ts';

// The projects in the sidebar, one of them folded, and the places that a new one can be created in.
export class ProjectsScene extends Scene {
  readonly name = 'projects';

  protected async play(folders: AppFolders) {
    const answered = { lastMessageAt: App.NOW - 15 * 60_000, answeredAt: App.NOW - 15 * 60_000 };
    Shop.open(folders, [
      { title: 'Accept gift cards', projectId: Shop.SHOP, ...answered, unseen: false },
      { title: 'Retry lost payments', projectId: Shop.ORDERS, ...answered, unseen: true },
      { title: 'Speed up reindexing', projectId: Shop.SEARCH, ...answered, unseen: false },
    ]);
    const app = await Scene.startApp(folders, { args: new HeldEvents(folders, []).args, claude: [new Turn().reply('Done.').lines] }, Scene.SESSION_WINDOW_WIDTH, 640);
    await Shop.connect(app);
    await app.click(Scene.row('Accept gift cards'));
    await app.click(Scene.projectRow('orders'));
    await app.waitUntilGone(Scene.row('Retry lost payments'));
    await this.picture(app, 'projects', Scene.PROJECTS);
    await app.click({ name: 'New project' });
    await app.find(Scene.dialogButton('gpu-box'));
    await this.dialogPicture(app, 'new-project-where', { ring: [Scene.dialogButton('Local machine'), Scene.dialogButton('Add a container or host')] });
  }
}
