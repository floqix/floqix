import { App } from '../../../../e2e/lib/app/app.ts';
import type { PictureFrame } from '../../../../e2e/lib/app/interfaces/PictureFrame.ts';
import type { AppFolders } from '../../../../e2e/lib/app-folders/appFolders.ts';
import { HeldEvents } from '../../../../e2e/lib/held-events/heldEvents.ts';
import { Turn } from '../../../../e2e/lib/turn.ts';
import { Scene } from './scene.ts';
import { Shop } from './shop.ts';

// The app's window at work: a session on the local machine asks whether to edit a file, the one in
// the container has answered, and on the SSH host, one works while the next waits its turn.
export class WindowScene extends Scene {
  readonly name = 'window';

  private static readonly FILE = 'src/checkout/total.ts';
  private static readonly TOTAL = '  return cart.items.reduce((sum, item) => sum + item.price, 0);';
  private static readonly CODE = `import type { Cart } from '../cart/cart.ts';\n\n// What a cart costs, in cents.\nexport function total(cart: Cart) {\n${WindowScene.TOTAL}\n}\n`;
  private static readonly EDIT = {
    file_path: WindowScene.FILE,
    old_string: WindowScene.TOTAL,
    new_string: [
      '  const items = cart.items.reduce((sum, item) => sum + item.price, 0);',
      '  // A gift card pays for as much as it can, and never more than the cart.',
      '  return items - Math.min(items, cart.giftCard?.balance ?? 0);',
    ].join('\n'),
  };
  // Every session's claude answers its first message with this one, and works on once it's
  // allowed.
  private static readonly ASKING = new Turn()
    .thinking()
    .call('read-1', 'Read', { file_path: WindowScene.FILE })
    .result('read-1', WindowScene.CODE)
    .text("`total()` only adds up the items, so I'll take the gift card off there. The card keeps what it doesn't need to pay, for the next order.")
    .call('edit-1', 'Edit', WindowScene.EDIT)
    .ask('ask-1', { tool_name: 'Edit', input: WindowScene.EDIT, description: WindowScene.FILE, tool_use_id: 'edit-1' })
    .wait(600_000)
    .result('edit-1', 'The file has been updated.')
    .reply('Done.').lines;
  private static readonly ALLOW = { selector: 'button', name: 'Allow once' };
  // What a picture shows of the permission prompt, with the answers to it pointed out.
  private static readonly PROMPT: PictureFrame = { of: [{ selector: '[role="group"], form', pattern: /^Do you want to make this edit/ }], padding: 10, ring: [{ selector: 'button', pattern: /^Deny/ }, { selector: 'button', name: 'More ways to allow' }] };

  protected async play(folders: AppFolders) {
    const answeredAt = App.NOW - 15 * 60_000;
    folders.repository('shop', { [WindowScene.FILE]: WindowScene.CODE });
    Shop.open(folders, [
      { title: 'Accept gift cards', projectId: Shop.SHOP },
      { title: 'Retry lost payments', projectId: Shop.ORDERS, lastMessageAt: answeredAt, answeredAt, unseen: true },
      { title: 'Speed up reindexing', projectId: Shop.SEARCH },
      { title: 'Tune the ranking', projectId: Shop.SEARCH },
    ]);
    const app = await Scene.startApp(folders, { args: new HeldEvents(folders, []).args, claude: [WindowScene.ASKING] }, Scene.SESSION_WINDOW_WIDTH, 620);
    await Shop.connect(app);
    await app.click(Scene.row('Speed up reindexing'));
    await app.send('A full reindex takes 40 minutes. Get it under 10.');
    await app.click(WindowScene.ALLOW);
    await app.click(Scene.row('Tune the ranking'));
    await app.send('Rank what is in stock above what is not.');
    await app.click(Scene.row('Accept gift cards'));
    await app.send('Let customers pay with a gift card.');
    await app.find(WindowScene.ALLOW);
    await app.resize(Scene.SESSION_WINDOW_WIDTH, 560);
    await this.picture(app, 'window');
    await app.resize(900, 760);
    await this.picture(app, 'permission-prompt', WindowScene.PROMPT);
    await this.narrowPicture(app, 'window', 620);
    await this.picture(app, 'permission-prompt-narrow', WindowScene.PROMPT);
  }
}
