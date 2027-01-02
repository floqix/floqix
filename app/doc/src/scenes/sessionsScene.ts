import { App } from '../../../../e2e/lib/app/app.ts';
import type { AppFolders } from '../../../../e2e/lib/app-folders/appFolders.ts';
import { HeldEvents } from '../../../../e2e/lib/held-events/heldEvents.ts';
import { Turn } from '../../../../e2e/lib/turn.ts';
import { Scene } from './scene.ts';
import { Shop } from './shop.ts';

// The sidebar, with a session in each state that it shows.
export class SessionsScene extends Scene {
  readonly name = 'sessions';

  private static readonly COMMAND = { command: 'npm install', description: 'Install the packages' };
  // Every session's claude answers its first message with the first of these, and works on once it's
  // allowed to run the command. Denied, it answers the next message with the other.
  private static readonly ASKING = new Turn()
    .thinking()
    .call('bash-1', 'Bash', SessionsScene.COMMAND)
    .ask('ask-1', { tool_name: 'Bash', input: SessionsScene.COMMAND, tool_use_id: 'bash-1' })
    .wait(600_000)
    .result('bash-1', 'Done.')
    .reply('Done.').lines;
  private static readonly FAILING = new Turn().thinking().error('API Error: 529 Overloaded').lines;
  private static readonly ALLOW = { selector: 'button', name: 'Allow once' };
  private static readonly SIDEBAR = { selector: 'nav[aria-label="Sidebar"]' };

  protected async play(folders: AppFolders) {
    const answered = (minutes: number) => ({ lastMessageAt: App.NOW - minutes * 60_000, answeredAt: App.NOW - minutes * 60_000 });
    Shop.open(folders, [
      { title: 'Accept gift cards', projectId: Shop.SHOP },
      { title: 'Round to the cent', projectId: Shop.SHOP, ...answered(40), unseen: true },
      { title: 'List the best sellers', projectId: Shop.SHOP, ...answered(180), unseen: false },
      { title: 'Retry lost payments', projectId: Shop.ORDERS },
      { title: 'Export to CSV', projectId: Shop.ORDERS },
      { title: 'Speed up reindexing', projectId: Shop.SEARCH },
      { title: 'Tune the ranking', projectId: Shop.SEARCH },
    ]);
    const app = await Scene.startApp(folders, { args: new HeldEvents(folders, []).args, claude: [SessionsScene.ASKING, SessionsScene.FAILING] }, Scene.SESSION_WINDOW_WIDTH, 640);
    await Shop.connect(app);
    await SessionsScene.ask(app, 'Export to CSV', 'Let the shop export its orders as CSV.');
    await app.click({ selector: 'button', pattern: /^Deny/ });
    await app.waitUntilGone(SessionsScene.ALLOW);
    await app.send('Go on, without new packages.');
    await app.find({ name: 'Claude ran into a problem' });
    for (const title of ['Retry lost payments', 'Speed up reindexing']) {
      await SessionsScene.ask(app, title, 'Find out what takes so long.');
      await app.click(SessionsScene.ALLOW);
      await app.waitUntilGone(SessionsScene.ALLOW);
    }
    await app.click(Scene.row('Tune the ranking'));
    await app.send('Rank what is in stock above what is not.');
    await app.find({ name: 'Next in line' });
    await SessionsScene.ask(app, 'Accept gift cards', 'Let customers pay with a gift card.');
    await this.picture(app, 'sessions', { of: [SessionsScene.SIDEBAR] });
  }

  // Sends message in the session called title, and waits until Claude asks whether to run its command.
  private static async ask(app: App, title: string, message: string) {
    await app.click(Scene.row(title));
    await app.send(message);
    await app.find(SessionsScene.ALLOW);
  }
}
