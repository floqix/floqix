import fs from 'node:fs';
import path from 'node:path';
import { App } from '../../../../e2e/lib/app/app.ts';
import type { AppFolders } from '../../../../e2e/lib/app-folders/appFolders.ts';
import { Turn } from '../../../../e2e/lib/turn.ts';
import { Scene } from './scene.ts';

// What goes in a message: an image and a file with its text, and the menu of slash commands.
export class MessagesScene extends Scene {
  readonly name = 'messages';

  private static readonly LOG = '2026-12-01 09:38:12 total 18.999999999999996\n'.repeat(40);
  // The menu of slash commands over the text box.
  private static readonly SLASH_MENU = { selector: 'div:has(> [role="listbox"][aria-label="Slash commands"])' };
  // Windows so high that there's room for the whole menu over the text box of a new session, which is
  // halfway down.
  private static readonly WINDOW = { width: Scene.STEP_WINDOW_WIDTH, height: 1000 };
  private static readonly NARROW_WINDOW = { width: App.NARROWEST, height: 1000 };

  protected async play(folders: AppFolders) {
    const files = [folders.writeBytes(['files', 'receipt.webp'], fs.readFileSync(path.join(Scene.IMAGES, 'chat.webp'))), folders.write(['files', 'checkout.log'], MessagesScene.LOG)];
    const projects = [{ id: 1, name: 'shop', path: folders.folder('shop'), open: true }];
    folders.sessions({ tabs: [{ id: 1, title: 'Round to the cent', projectId: 1, renamed: true }, { id: 2, title: 'Tidy up', projectId: 1, renamed: true }], selectedId: 1, nextId: 3, projects, nextProjectId: 2 });
    const app = await Scene.startApp(folders, { claude: [new Turn().reply('It adds the prices up as fractions, and rounds only what it shows.').lines] }, Scene.PAGE_WINDOW_WIDTH, 800);
    await app.send('How does the cart add up its total?');
    await app.find({ pattern: /^Worked for \d+s$/ });
    await app.dropFiles({ name: 'Prompt' }, files);
    await app.find({ pattern: /checkout\.log/ });
    await app.click({ name: 'Prompt' });
    await app.type('The receipt is off by a cent. What does the log say?');
    await this.partsPicture(app, 'message', { of: [Scene.TEXT_BOX], padding: 12 });
    await app.resize(Scene.PAGE_WINDOW_WIDTH, 800);
    await app.click(Scene.row('Tidy up'));
    await app.click({ name: 'Prompt' });
    await app.type('/');
    await app.find({ selector: '[role="option"]', pattern: /^\/calendar:schedule/ });
    await this.partsPicture(app, 'slash-menu', { of: [MessagesScene.SLASH_MENU, Scene.TEXT_BOX] }, { window: MessagesScene.WINDOW, narrowWindow: MessagesScene.NARROW_WINDOW });
  }
}
