// The Performance page, which the sidebar's Performance row opens in the chat's place, to
// find what makes the app slow (see ui/src/components/performance-monitor/). What it
// shows is what it measures as the test runs, such as how long the click that opened it
// took, which differs from one run to the next, and with it which rows and tables show,
// so its test checks what it's made of, its sections, rather than a screenshot.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { AppFolders } from './lib/app-folders/appFolders.ts';
import { Screenshots } from './lib/screenshots/screenshots.ts';

const TIMEOUT = 300_000;

test("the sidebar's Performance row opens the Performance page, with its sections in order", { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await AppFolders.make(t).startApp();

  // When
  await app.click({ selector: 'button', name: 'Performance' });
  // The last section, which shows once the main process has given its first reading.
  await app.find({ selector: 'section h2', name: 'Setup' });
  // CPU's heading says how many cores the computer has, such as CPU · 4 cores.
  const sections = (await app.texts({ selector: 'section h2' })).map((title) => title.replace(/ · \d+ cores?$/, ''));

  // Then
  assert.deepEqual(sections, ['Typing', 'Slow frames', 'React renders', 'Main process', 'CPU', 'Processes', 'Page', 'Setup']);
});

test('opening a session from the Performance page goes back to its chat', { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await AppFolders.make(t).startApp();
  await app.click({ selector: 'button', name: 'Performance' });
  await app.find({ selector: 'section h2', name: 'Typing' });

  // When
  await app.click({ selector: '[data-tab-row]', name: /^Tab 1/ });
  await app.find('Prompt');

  // Then
  Screenshots.check({ 'performance-back-to-chat': await app.screenshot() });
});
