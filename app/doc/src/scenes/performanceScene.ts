import type { AppFolders } from '../../../../e2e/lib/app-folders/appFolders.ts';
import { HeldEvents } from '../../../../e2e/lib/held-events/heldEvents.ts';
import { Turn } from '../../../../e2e/lib/turn.ts';
import { Scene } from './scene.ts';
import { Shop } from './shop.ts';

// The Performance page, once someone has typed a message. Its figures are those of the app that the
// picture is taken of, so they differ a little each time.
export class PerformanceScene extends Scene {
  readonly name = 'performance';

  // The keys typed, which the page times. What they say shows nowhere in the picture.
  private static readonly KEYS = 'keepagiftcarduntilithasnothinglefton';

  protected async play(folders: AppFolders) {
    Shop.open(folders, [{ title: 'Accept gift cards', projectId: Shop.SHOP }]);
    const app = await Scene.startApp(folders, { args: new HeldEvents(folders, []).args, claude: [new Turn().reply('Done.').lines] }, Scene.PAGE_WINDOW_WIDTH, 800);
    await app.click({ selector: 'nav button', name: 'Performance' });
    await app.click({ selector: 'main button', name: 'Clear' });
    await app.click(Scene.row('Accept gift cards'));
    await app.click({ name: 'Prompt' });
    for (const key of PerformanceScene.KEYS) await app.press(key);
    await app.click({ selector: 'nav button', name: 'Performance' });
    await app.find({ name: 'Median' });
    // Both end under the card with the times of the keys.
    await this.picture(app, 'performance', { ...Scene.PANEL, height: 640 });
    await this.narrowPicture(app, 'performance', 800, { height: 700 });
  }
}
