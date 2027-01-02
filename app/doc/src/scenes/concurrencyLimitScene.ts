import type { App } from '../../../../e2e/lib/app/app.ts';
import type { PictureFrame } from '../../../../e2e/lib/app/interfaces/PictureFrame.ts';
import type { AppFolders } from '../../../../e2e/lib/app-folders/appFolders.ts';
import { HeldEvents } from '../../../../e2e/lib/held-events/heldEvents.ts';
import { Turn } from '../../../../e2e/lib/turn.ts';
import { Scene } from './scene.ts';
import { Shop } from './shop.ts';

// A limit on a project's concurrent sessions: a session that waits its turn, and the project's
// settings, where the limit is set.
export class ConcurrencyLimitScene extends Scene {
  readonly name = 'concurrency-limit';

  private static readonly WORKING = new Turn().thinking().call('bash-1', 'Bash', { command: 'npm run reindex', description: 'Time a full reindex' }).wait(600_000).result('bash-1', 'Done.').reply('Done.').lines;
  // What a picture shows of the project's settings, from its name to Save, with a ring around the limit.
  private static readonly SETTING: PictureFrame = {
    of: [{ selector: 'main header' }, { selector: 'main button', name: 'Save' }],
    ring: [{ selector: 'div:has(> [role="radiogroup"])' }],
    ringGap: Scene.FIELDS_RING_GAP,
  };

  protected async play(folders: AppFolders) {
    Shop.open(folders, [
      { title: 'Accept gift cards', projectId: Shop.SHOP },
      { title: 'Speed up reindexing', projectId: Shop.SEARCH },
      { title: 'Tune the ranking', projectId: Shop.SEARCH },
    ]);
    const app = await Scene.startApp(folders, { args: new HeldEvents(folders, []).args, claude: [ConcurrencyLimitScene.WORKING] }, Scene.SESSION_WINDOW_WIDTH, 520);
    await Shop.connect(app);
    await app.click(Scene.row('Speed up reindexing'));
    await app.send('A full reindex takes 40 minutes. Get it under 10.');
    await app.click(Scene.row('Tune the ranking'));
    await app.send('Rank what is in stock above what is not.');
    await app.find({ name: 'Next in line' });
    await app.waitUntilStill({ name: 'Prompt' });
    await this.picture(app, 'limit-waiting');
    await this.narrowPicture(app, 'limit-waiting', 420);
    await this.takeProjectMenu(app);
    await app.click(Scene.row('Tune the ranking'));
    await app.resize(Scene.PAGE_WINDOW_WIDTH, 800);
    await app.click({ name: 'Change limit' });
    await app.waitForFocus({ name: 'Max concurrent sessions' });
    await app.type('3');
    await this.picture(app, 'project-settings', { ...Scene.PANEL, height: 630 });
    await this.narrowPicture(app, 'project-settings', 720);
    await this.partsPicture(app, 'limit-setting', ConcurrencyLimitScene.SETTING);
  }

  // Takes the picture of the project's menu, over a session with nothing in it yet, in a window so
  // high that its text box is below the menu, so that nothing shows cut off around it.
  private async takeProjectMenu(app: App) {
    const settings = { selector: '[role="menuitem"]', pattern: /^Project settings/ };
    await app.resize(900, 1000);
    await app.click(Scene.row('Accept gift cards'));
    await app.hover(Scene.projectRow('search'));
    await app.click({ name: 'Project actions for search' });
    await app.find(settings);
    await this.picture(app, 'project-menu', { of: [Scene.projectRow('search'), { selector: '[role="menu"]' }, { selector: 'nav button', name: 'Tasks' }], padding: 8, ring: [settings], ringGap: 0 }, { pointing: true });
    await app.press('Escape');
    await app.waitUntilGone({ selector: '[role="menu"]' });
  }
}
