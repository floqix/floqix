import type { AppFolders } from '../../../../e2e/lib/app-folders/appFolders.ts';
import { HeldEvents } from '../../../../e2e/lib/held-events/heldEvents.ts';
import { Turn } from '../../../../e2e/lib/turn.ts';
import { Scene } from './scene.ts';
import { Shop } from './shop.ts';

// Your MCP servers, which are the mock claude's: the Skills page's list of them, and the page of one
// that needs a sign-in.
export class McpServersScene extends Scene {
  readonly name = 'mcp-servers';

  protected async play(folders: AppFolders) {
    Shop.open(folders, [{ title: 'Accept gift cards', projectId: Shop.SHOP }]);
    const app = await Scene.startApp(folders, { args: new HeldEvents(folders, []).args, claude: [new Turn().reply('Done.').lines] }, Scene.PAGE_WINDOW_WIDTH, 600);
    await Shop.connect(app);
    await app.click({ selector: 'nav button', name: 'Skills' });
    await app.click({ selector: '[role="tab"]', pattern: /^MCP servers/ });
    await app.find({ name: 'Needs sign-in' });
    await app.waitForCount({ selector: 'main button', pattern: /Synced$/ }, 3);
    await this.picture(app, 'mcp-servers', { ...Scene.PANEL, height: 446 });
    await this.narrowPicture(app, 'mcp-servers', 516);
    await app.resize(Scene.PAGE_WINDOW_WIDTH, 600);
    await app.click({ selector: 'main button', pattern: /^sentry/ });
    await app.find({ name: 'Check again' });
    await this.picture(app, 'mcp-server', { ...Scene.PANEL, height: 430 });
    await this.narrowPicture(app, 'mcp-server', 500);
  }
}
