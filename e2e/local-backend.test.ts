// The app's local backend, the program that runs Claude for the sessions on the local machine,
// apart from the app (see LocalBackend in ui/src/lib/local-backend/): a session works on in it
// once the app has closed, and the app takes it up as it opens again. The claude is a mock,
// but a program of its own (see InstalledClaude), as the one --mock-claude gives runs inside
// the app. A hidden copy's backend stops with it, unless it's started with --keep-backend.
import { test } from 'node:test';
import { AppFolders } from './lib/app-folders/appFolders.ts';
import { InstalledClaude } from './lib/installedClaude.ts';
import { Screenshots } from './lib/screenshots/screenshots.ts';
import { Turn } from './lib/turn.ts';

const TIMEOUT = 300_000;

// How long Claude worked, which counts on while the app is closed, for as long as that takes:
// over 10 seconds, as the turn waits that long, so its two digits are always as wide.
const WORKED_FOR = { selector: 'button, p, span', name: /^Worked for/ };

test('a session on the local machine works on once the app has closed, and has its answer as the app opens again', { timeout: TIMEOUT, skip: !InstalledClaude.CAN_INSTALL }, async (t) => {
  // Given
  const folders = AppFolders.make(t);
  InstalledClaude.install(folders, [new Turn().call('read-1', 'Read', { file_path: 'notes.txt' }).wait(10_000).result('read-1', 'The beds were watered.').reply('The beds are watered.').lines]);
  const app = await folders.startApp({ args: ['--keep-backend'] });
  await app.send('How are the beds?');
  await app.find(/notes\.txt/);
  await app.close();

  // When
  const again = await folders.startApp();
  await again.find('The beds are watered.');

  // Then
  Screenshots.check({ 'backend-answered': await again.screenshot({ mask: [WORKED_FOR] }) });
});
