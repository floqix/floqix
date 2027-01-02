import type { AppFolders } from '../../../../e2e/lib/app-folders/appFolders.ts';
import { Turn } from '../../../../e2e/lib/turn.ts';
import { Scene } from './scene.ts';

// A chat once Claude has answered: the line that its steps are folded into, the file that it changed
// with its diff, and its reply.
export class ChatScene extends Scene {
  readonly name = 'chat';

  private static readonly FILE = 'src/cart/quantity.ts';
  private static readonly EDIT = { file_path: ChatScene.FILE, old_string: '  return Number(text);', new_string: '  const quantity = Math.trunc(Number(text));\n  return Math.max(quantity, 1);' };
  private static readonly ANSWER = new Turn()
    .thinking()
    .call('grep-1', 'Grep', { pattern: 'quantity', path: 'src' })
    .result('grep-1', `Found 1 file\n${ChatScene.FILE}`)
    .call('read-1', 'Read', { file_path: ChatScene.FILE })
    .result('read-1', '1\texport function quantityOf(text: string) {\n2\t  return Number(text);\n3\t}')
    .call('edit-1', 'Edit', ChatScene.EDIT)
    .result('edit-1', 'The file has been updated.', {
      details: {
        filePath: ChatScene.FILE,
        structuredPatch: [
          {
            oldStart: 1,
            oldLines: 3,
            newStart: 1,
            newLines: 4,
            lines: [' export function quantityOf(text: string) {', '-  return Number(text);', '+  const quantity = Math.trunc(Number(text));', '+  return Math.max(quantity, 1);', ' }'],
          },
        ],
      },
    })
    .call('bash-1', 'Bash', { command: 'npm test -- cart', description: 'Run the tests of the cart' })
    .result('bash-1', '12 passed')
    .reply(`The cart took any number that someone typed. [quantity.ts](${ChatScene.FILE}) now makes it a whole one, and at least 1. The cart's 12 tests pass.`).lines;

  protected async play(folders: AppFolders) {
    const folder = folders.repository('shop', { [ChatScene.FILE]: 'export function quantityOf(text: string) {\n  return Number(text);\n}\n' });
    folders.sessions({ tabs: [{ id: 1, title: 'Fix the quantity field', projectId: 1, renamed: true }], selectedId: 1, nextId: 2, projects: [{ id: 1, name: 'shop', path: folder, open: true }], nextProjectId: 2 });
    const app = await Scene.startApp(folders, { claude: [ChatScene.ANSWER] }, Scene.PAGE_WINDOW_WIDTH, 560);
    await app.send('The cart lets you order half a mug, or none. Fix that.');
    await app.find({ pattern: /^Worked for \d+s$/ });
    await this.picture(app, 'chat', Scene.PANEL);
    await this.narrowPicture(app, 'chat', 600);
  }
}
