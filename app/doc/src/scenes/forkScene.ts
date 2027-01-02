import type { AppFolders } from '../../../../e2e/lib/app-folders/appFolders.ts';
import { Turn } from '../../../../e2e/lib/turn.ts';
import { Scene } from './scene.ts';

// A session where Claude offers two ways to go on, and the fork that takes the second.
export class ForkScene extends Scene {
  readonly name = 'fork';

  private static readonly TITLE = 'Speed up checkout';
  private static readonly WAYS = new Turn()
    .thinking()
    .call('read-1', 'Read', { file_path: 'src/checkout/page.ts' })
    .result('read-1', 'const rates = await shippingRates(cart);\nrender(cart, rates);\n')
    .reply('It waits for the shipping rates before it shows anything. Two ways out:\n\n1. **Keep the rates for an hour,** so that most customers never wait for them.\n2. **Show the page first,** and fill the rates in once they come.\n\nWhich one do you want?').lines;
  // What the chat shows of Claude's latest reply, with the buttons under it.
  private static readonly REPLY = { selector: 'main .group\\/message', nth: -1 };
  private static readonly FORK = { selector: 'button', pattern: /^Fork this session/, nth: -1 };

  protected async play(folders: AppFolders) {
    const projects = [{ id: 1, name: 'shop', path: folders.repository('shop', { 'README.md': '# shop\n' }), open: true }];
    folders.sessions({ tabs: [{ id: 1, title: ForkScene.TITLE, projectId: 1, renamed: true }, { id: 2, title: 'Sell gift cards', projectId: 1, renamed: true }], selectedId: 1, nextId: 3, projects, nextProjectId: 2 });
    const app = await Scene.startApp(folders, { claude: [ForkScene.WAYS] }, Scene.STEP_WINDOW_WIDTH, 800);
    await app.send('The checkout takes 3 seconds to load. What can we do?');
    await app.find({ pattern: /^Worked for \d+s$/ });
    await this.partsPicture(app, 'fork', { of: [ForkScene.REPLY], ring: [ForkScene.FORK], ringGap: 0 });
    await app.click(ForkScene.FORK);
    await app.find(Scene.row(`Fork of ${ForkScene.TITLE}`));
    await app.click({ name: 'Prompt' });
    await app.type('Show the page first.');
    await app.resize(Scene.SESSION_WINDOW_WIDTH, 560);
    await this.picture(app, 'fork-session', { ring: [Scene.row(`Fork of ${ForkScene.TITLE}`)], ringGap: 0 });
    await this.narrowPicture(app, 'fork-session', 560);
  }
}
