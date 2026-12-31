// The host server on the local machine, the app's child process that runs Claude for the
// sessions there (see LocalHostServer in app/ui/src/lib/host-clients/). The claude is a
// mock, but a program of its own (see InstalledClaude), as the one --mock-claude gives runs
// inside the app, without the host server.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { AppFolders } from './lib/app-folders/appFolders.ts';
import { InstalledClaude } from './lib/installed-claude/installedClaude.ts';
import { Screenshots } from './lib/screenshots/screenshots.ts';
import { Turn } from './lib/turn.ts';

const TIMEOUT = 300_000;

// How long Claude worked, which counts in how long the host server and claude took to start.
const WORKED_FOR = { selector: 'button, p, span', pattern: /^Worked for/ };

test('a session on the local machine has its answer from a claude that the host server runs', { timeout: TIMEOUT, skip: !InstalledClaude.CAN_INSTALL }, async (t) => {
  // Given
  const folders = AppFolders.make(t);
  InstalledClaude.install(folders, [new Turn().call('read-1', 'Read', { file_path: 'notes.txt' }).result('read-1', 'The beds were watered.').reply('The beds are watered.').lines]);
  const app = await folders.startApp();

  // When
  await app.send('How are the beds?');
  await app.find({ pattern: /^Worked for/ });

  // Then
  Screenshots.check({ 'local-session-answered': await app.screenshot({ mask: [WORKED_FOR] }) });
});

test('a message to a session on the local machine goes through the event bus of the app, then that of the host server', { timeout: TIMEOUT, skip: !InstalledClaude.CAN_INSTALL }, async (t) => {
  // Given
  const folders = AppFolders.make(t);
  InstalledClaude.install(folders, [new Turn().reply('The beds are watered.').lines]);
  const app = await folders.startApp();

  // When
  await app.send('How are the beds?');
  await app.find({ pattern: /^Worked for/ });
  await app.click({ selector: 'button', name: 'Performance' });
  await app.click({ selector: '[role="tab"]', pattern: /^Events/ });
  await app.find({ selector: 'table button', pattern: /^MessageReceivedEvent/ });
  const events = await app.texts({ selector: 'table button' });

  // Then
  const messages = events.filter((type) => type.startsWith('Message'));
  assert.deepEqual(messages, ['MessageReceivedEvent', 'MessageSentEvent']);
});
