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

  protected async play(folders: AppFolders) {
    Shop.open(folders, [
      { title: 'Accept gift cards', projectId: Shop.SHOP },
      { title: 'Speed up reindexing', projectId: Shop.SEARCH },
      { title: 'Tune the ranking', projectId: Shop.SEARCH },
    ]);
    const app = await Scene.startApp(folders, { args: new HeldEvents(folders, []).args, claude: [ConcurrencyLimitScene.WORKING] }, 720, 520);
    await Shop.connect(app);
    await app.click(Scene.row('Speed up reindexing'));
    await app.send('A full reindex takes 40 minutes. Get it under 10.');
    await app.click(Scene.row('Tune the ranking'));
    await app.send('Rank what is in stock above what is not.');
    await app.find({ name: 'Next in line' });
    await app.waitUntilStill({ name: 'Prompt' });
    await this.picture(app, 'limit-waiting');
    await this.narrowPicture(app, 'limit-waiting', 560);
    await app.resize(900, 800);
    await app.click({ name: 'Change limit' });
    await app.waitForFocus({ name: 'Max concurrent sessions' });
    await app.type('3');
    await this.picture(app, 'limit-setting', { ...Scene.PANEL, height: 630 });
  }
}
