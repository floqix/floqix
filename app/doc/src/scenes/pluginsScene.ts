import type { AppFolders } from '../../../../e2e/lib/app-folders/appFolders.ts';
import { HeldEvents } from '../../../../e2e/lib/held-events/heldEvents.ts';
import { Turn } from '../../../../e2e/lib/turn.ts';
import { ChangelogPlugin } from './changelogPlugin.ts';
import { Scene } from './scene.ts';
import { Shop } from './shop.ts';

// Your plugins, which are the mock claude's: the Skills page's list of them, and the page of one that
// Claude Code couldn't load all of.
export class PluginsScene extends Scene {
  readonly name = 'plugins';

  protected async play(folders: AppFolders) {
    ChangelogPlugin.install(folders);
    Shop.open(folders, [{ title: 'Accept gift cards', projectId: Shop.SHOP }]);
    const app = await Scene.startApp(folders, { args: new HeldEvents(folders, []).args, claude: [new Turn().reply('Done.').lines] }, Scene.PAGE_WINDOW_WIDTH, 600);
    await Shop.connect(app);
    await app.click({ selector: 'nav button', name: 'Skills' });
    await app.click({ selector: '[role="tab"]', name: 'Plugins' });
    await app.find({ selector: 'main button', pattern: /^changelog.*Synced$/ });
    await this.picture(app, 'plugins', { ...Scene.PANEL, height: 466 });
    await this.narrowPicture(app, 'plugins', 480);
    await app.resize(Scene.PAGE_WINDOW_WIDTH, 700);
    await app.click({ selector: 'main button', pattern: /^changelog/ });
    await app.find({ name: 'Hook load failed: JSON Parse error: Unexpected EOF' });
    await this.picture(app, 'plugin', { ...Scene.PANEL, height: 612 });
    await this.narrowPicture(app, 'plugin', 744);
  }
}
