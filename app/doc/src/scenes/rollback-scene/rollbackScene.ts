import fs from 'node:fs';
import path from 'node:path';
import type { AppFolders } from '../../../../../e2e/lib/app-folders/appFolders.ts';
import { Turn } from '../../../../../e2e/lib/turn.ts';
import { Scene } from '../scene.ts';

// A session that's rolled back to before Claude changed a file and created another. What the app
// would restore, it asks the claude that's installed, which here is a script (see RewindingClaude),
// so on Windows, where claude has to be an .exe, this scene can't be played.
export class RollbackScene extends Scene {
  readonly name = 'rollback';

  private static readonly CLAUDE = path.join(import.meta.dirname, 'rewindingClaude.ts');
  private static readonly FILES = ['src/checkout/rates.ts', 'src/checkout/ratesCache.ts'];
  private static readonly EDIT = { file_path: RollbackScene.FILES[0], old_string: '  return fetchRates(cart);', new_string: '  const kept = cache.get(cart);\n  return kept ?? fetchRates(cart);' };
  private static readonly ANSWER = new Turn()
    .thinking()
    .call('edit-1', 'Edit', RollbackScene.EDIT)
    .result('edit-1', 'The file has been updated.')
    .call('write-1', 'Write', { file_path: RollbackScene.FILES[1], content: 'export const HOUR = 3_600_000;\n' })
    .result('write-1', 'The file has been created.')
    .reply('The checkout now keeps the shipping rates for an hour, so it loads in 0.4 seconds once someone in the same city has looked. A new rate can take up to an hour to show.').lines;
  // What the chat shows of Claude's latest reply, with the buttons under it.
  private static readonly REPLY = { selector: 'main .group\\/message', nth: -1 };
  private static readonly ROLL_BACK = { selector: 'button', name: 'Roll back to here', nth: -1 };

  canPlay() {
    return process.platform !== 'win32';
  }

  protected async play(folders: AppFolders) {
    const command = [process.execPath, RollbackScene.CLAUDE, ...RollbackScene.FILES].map((each) => `'${each}'`).join(' ');
    fs.chmodSync(folders.write(['home', '.local', 'bin', 'claude'], `#!/bin/sh\nexec ${command}\n`), 0o755);
    folders.sessions({ tabs: [{ id: 1, title: 'Speed up checkout', projectId: 1, renamed: true }], selectedId: 1, nextId: 2, projects: [{ id: 1, name: 'shop', path: folders.folder('shop'), open: true }], nextProjectId: 2 });
    const app = await Scene.startApp(folders, { claude: [RollbackScene.ANSWER] }, Scene.STEP_WINDOW_WIDTH, 800);
    await app.send('Keep the shipping rates for an hour.');
    await app.find({ pattern: /^Worked for \d+s$/ });
    await this.partsPicture(app, 'roll-back', { of: [RollbackScene.REPLY], ring: [RollbackScene.ROLL_BACK], ringGap: 0 });
    await app.click(RollbackScene.ROLL_BACK);
    await app.find({ name: RollbackScene.FILES[1] });
    await this.dialogPicture(app, 'roll-back-dialog', {});
  }
}
