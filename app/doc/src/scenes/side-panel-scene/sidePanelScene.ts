import { App } from '../../../../../e2e/lib/app/app.ts';
import type { AppFolders } from '../../../../../e2e/lib/app-folders/appFolders.ts';
import { Turn } from '../../../../../e2e/lib/turn.ts';
import { Scene } from '../scene.ts';
import { GiftCardPage } from './giftCardPage.ts';

// What the side panel shows beside a chat: what Claude has made in the session, one of the pages that
// it made, and the change that it asks about.
export class SidePanelScene extends Scene {
  readonly name = 'side-panel';

  private static readonly FILE = 'src/checkout/pay.ts';
  private static readonly PAYING = '  await charge(order.customer, order.total);';
  private static readonly CODE = `import { charge } from '../payments/charge.ts';\nimport type { Order } from '../orders/order.ts';\n\n// Has the customer pay for an order.\nexport async function pay(order: Order) {\n${SidePanelScene.PAYING}\n}\n`;
  private static readonly EDIT = {
    file_path: SidePanelScene.FILE,
    old_string: SidePanelScene.PAYING,
    new_string: '  // A gift card pays for what it can, and the customer for the rest.\n  const due = order.total - useGiftCard(order);\n  if (due > 0) await charge(order.customer, due);',
  };
  private static readonly ASKING = new Turn()
    .thinking()
    .call('edit-1', 'Edit', SidePanelScene.EDIT)
    .ask('ask-1', { tool_name: 'Edit', input: SidePanelScene.EDIT, description: SidePanelScene.FILE, tool_use_id: 'edit-1' })
    .result('edit-1', 'The file has been updated.')
    .reply('Done.').lines;
  private static readonly PANEL_BESIDE = { selector: 'aside[aria-label="Side panel"]' };
  // A window with room for the panel beside the chat, and one where the panel, which leaves the chat a
  // column beside a page or a change, is about as wide as a picture can be.
  private static readonly WINDOW = { width: 1100, height: 540 };
  private static readonly WIDE_WINDOW = { width: 1330, height: 464 };
  // How much of the panel a picture of the change shows, as there's nothing under it.
  private static readonly CHANGE_HEIGHT = 270;

  protected async play(folders: AppFolders) {
    const minutes = (count: number) => App.NOW - count * 60_000;
    const folder = folders.repository('shop', { [SidePanelScene.FILE]: SidePanelScene.CODE });
    const page = folders.write(['shop', '.artifacts', 'gift-card-page.html'], GiftCardPage.html());
    const artifacts = [
      { kind: 'commit', sha: '5d20f7a', title: 'Keep what is left on a gift card', branch: 'gift-cards', reportedAt: minutes(1_110) },
      { kind: 'preview', file: page, title: GiftCardPage.TITLE, reportedAt: minutes(48), editedAt: minutes(35) },
      { kind: 'commit', sha: '3f2a9c1', title: 'Sell gift cards', branch: 'gift-cards', reportedAt: minutes(14) },
      { kind: 'pull_request', url: 'https://github.com/acme/shop/pull/128', number: 128, title: 'Sell gift cards', branch: 'gift-cards', base: 'main', reportedAt: minutes(12) },
    ];
    folders.sessions(
      { tabs: [{ id: 1, title: 'Sell gift cards', projectId: 1, renamed: true }], selectedId: 1, nextId: 2, projects: [{ id: 1, name: 'shop', path: folder, open: true }], nextProjectId: 2 },
      { 1: { messages: [], sessionId: null, artifacts } },
    );
    const app = await Scene.startApp(folders, { claude: [SidePanelScene.ASKING] }, SidePanelScene.WINDOW.width, SidePanelScene.WINDOW.height);
    await app.click({ name: 'Open side panel' });
    await app.until('the thumbnail of the page', `document.querySelector('aside iframe') !== null`);
    await this.picture(app, 'side-panel', { of: [SidePanelScene.PANEL_BESIDE] });
    await app.resize(SidePanelScene.WIDE_WINDOW.width, SidePanelScene.WIDE_WINDOW.height);
    await app.click({ selector: 'aside button', name: 'Open' });
    await app.find({ name: 'Open in browser' });
    await this.picture(app, 'preview', { of: [SidePanelScene.PANEL_BESIDE] });
    await app.resize(App.NARROWEST, 560);
    await app.click({ name: 'Open side panel' });
    await app.find({ name: 'Open in browser' });
    await this.picture(app, 'preview-narrow', { of: [SidePanelScene.PANEL_BESIDE] });
    await app.resize(SidePanelScene.WIDE_WINDOW.width, SidePanelScene.WIDE_WINDOW.height);
    await app.press('Escape');
    await app.send('Let customers pay with a gift card.');
    await app.click({ selector: 'button', name: 'Open diff' });
    await app.find({ name: 'Waiting for your answer' });
    await this.picture(app, 'changes', { of: [SidePanelScene.PANEL_BESIDE], height: SidePanelScene.CHANGE_HEIGHT });
    await app.resize(App.NARROWEST, 560);
    await app.click({ selector: 'button', name: 'Open diff' });
    await app.find({ name: 'Waiting for your answer' });
    await this.picture(app, 'changes-narrow', { of: [SidePanelScene.PANEL_BESIDE], height: SidePanelScene.CHANGE_HEIGHT });
  }
}
