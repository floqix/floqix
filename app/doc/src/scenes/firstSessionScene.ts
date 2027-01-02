import type { AppFolders } from '../../../../e2e/lib/app-folders/appFolders.ts';
import { HeldEvents } from '../../../../e2e/lib/held-events/heldEvents.ts';
import { Turn } from '../../../../e2e/lib/turn.ts';
import { Scene } from './scene.ts';

// The app as it opens the first time: a project on the local machine is created, and Claude gets
// its first message there.
export class FirstSessionScene extends Scene {
  readonly name = 'first-session';

  // What the pictures show in place of the project's real folder, which is a temporary one in
  // your user's folder.
  private static readonly FOLDER = 'C:\\code\\shop';
  private static readonly ANSWER = new Turn()
    .thinking()
    .call('read-1', 'Read', { file_path: 'README.md' })
    .result('read-1', '# shop')
    .call('glob-1', 'Glob', { pattern: 'src/**/*.ts' })
    .result('glob-1', '24 files')
    .reply("It's an online shop: a catalogue, a cart and a checkout, in TypeScript. `src/checkout/` is where an order is paid for, and `npm test` runs its 48 tests.").lines;

  protected async play(folders: AppFolders) {
    const folder = folders.repository('shop', { 'README.md': '# shop\n' });
    const app = await Scene.startApp(folders, { args: new HeldEvents(folders, []).args, claude: [FirstSessionScene.ANSWER] }, 720, 480);
    await app.click({ name: 'New project' });
    await this.picture(app, 'new-project-local', { ...Scene.DIALOG, ring: [Scene.dialogButton('Local machine')] });
    await app.click({ name: 'Local machine', within: { selector: '[role="dialog"]' } });
    await app.click({ name: 'My project' });
    await app.type('shop');
    await app.press('Tab');
    await app.type(FirstSessionScene.FOLDER);
    await this.picture(app, 'new-project-folder', { ...Scene.DIALOG, ring: Scene.PROJECT_FIELDS });
    await app.press('a', { ctrl: true });
    await app.type(folder);
    await app.click({ selector: 'button', name: 'Create project' });
    await app.click({ selector: 'main button', name: 'New session' });
    await app.click({ name: 'Prompt' });
    await app.type('What does this project do?');
    await this.picture(app, 'first-message', { ring: [Scene.TEXT_BOX] });
    await this.narrowPicture(app, 'first-message', 320, { ring: [Scene.TEXT_BOX] });
  }
}
