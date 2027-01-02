import type { AppFolders } from '../../../../e2e/lib/app-folders/appFolders.ts';
import { Turn } from '../../../../e2e/lib/turn.ts';
import { Scene } from './scene.ts';

// Messages that wait over the text box while Claude works.
export class QueueScene extends Scene {
  readonly name = 'queue';

  private static readonly WORKING = new Turn()
    .thinking()
    .text("The test signs in before the session's cookie is set, so it fails whenever the server is slow. I'll have it wait for the cookie, then run it 50 times.")
    .call('bash-1', 'Bash', { command: 'npm test -- login --repeat 50', description: 'Run the login test 50 times' })
    .wait(600_000)
    .result('bash-1', 'All passed.')
    .reply('Done.').lines;

  protected async play(folders: AppFolders) {
    folders.sessions({ tabs: [{ id: 1, title: 'Fix the flaky login test', projectId: 1, renamed: true }], selectedId: 1, nextId: 2, projects: [{ id: 1, name: 'shop', path: folders.folder('shop'), open: true }], nextProjectId: 2 });
    const app = await Scene.startApp(folders, { claude: [QueueScene.WORKING] }, 900, 600);
    await app.send('The login test fails about one run in ten. Fix it.');
    await app.find({ pattern: /^Run the login test/ });
    await app.send('Run all the tests');
    await app.waitUntilStill({ name: 'Run all the tests' });
    await app.send('Then commit it');
    await app.find({ name: '2 Queued Messages' });
    await app.waitUntilStill({ name: 'Then commit it' });
    await this.picture(app, 'queue', Scene.PANEL);
    await this.narrowPicture(app, 'queue', 640);
  }
}
