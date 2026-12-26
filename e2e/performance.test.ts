// The Performance page, which the sidebar's Performance row opens in the chat's place, to
// find what makes the app slow (see app/ui/src/components/performance-monitor/). What it
// shows is what it measures as the test runs, such as how long the click that opened it
// took, which differs from one run to the next, and with it which rows and tables show,
// and which of its tabs are marked, so its tests check what it's made of, the sections
// under each of its tabs, and how they're laid out, rather than a screenshot.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { AppFolders } from './lib/app-folders/appFolders.ts';
import { Screenshots } from './lib/screenshots/screenshots.ts';

const TIMEOUT = 300_000;

// Slow code in the page, which takes 120 ms over each key, so that every run has slow keys
// and long animation frames to show.
const SLOW_KEYS = `addEventListener('keydown', function slowKey() { for (const end = performance.now() + 120; performance.now() < end; ); }) ?? true`;

// What comes last under each of the page's tabs, once its figures are in.
const LAST = {
  Responsiveness: { selector: 'table', name: 'The code that ran longest in long animation frames' },
  Processes: { selector: 'table', name: 'IPC messages between the page and the main process' },
  Setup: { selector: 'section h2', name: 'Page' },
};

test("the sidebar's Performance row opens the Performance page, with its sections under three tabs", { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await AppFolders.make(t).startApp();

  // When
  await app.click({ selector: 'button', name: 'Performance' });
  await app.find({ selector: 'section h2', name: 'Typing' });
  const responsiveness = await app.texts({ selector: 'section h2' });
  // A tab's name ends with what its indicator means while it has one, such as Processes,
  // worth a look.
  await app.click({ selector: '[role="tab"]', name: /^Processes/ });
  // The tab's last section, which shows once the main process has given its first reading.
  await app.find({ selector: 'section h2', name: 'Main process' });
  // CPU's heading says how many cores the machine has, such as CPU · 4 cores.
  const processes = (await app.texts({ selector: 'section h2' })).map((title) => title.replace(/ · \d+ cores?$/, ''));
  await app.click({ selector: '[role="tab"]', name: /^Setup/ });
  await app.find({ selector: 'section h2', name: 'Setup' });
  const setup = await app.texts({ selector: 'section h2' });

  // Then
  const expected = {
    responsiveness: ['Typing', 'Long animation frames', 'React renders'],
    processes: ['CPU', 'Processes', 'Main process'],
    setup: ['Setup', 'Page'],
  };
  assert.deepEqual({ responsiveness, processes, setup }, expected);
});

test("each of the Performance page's tabs is laid out right, in the narrowest window too", { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await AppFolders.make(t).startApp();
  await app.until('the page to take its time over each key', SLOW_KEYS);
  await app.click('Prompt');
  for (const letter of 'beds') await app.press(letter);
  await app.click({ selector: 'button', name: 'Performance' });

  // When
  const problems: Record<string, (string[] | undefined)[]> = {};
  for (const [tab, last] of Object.entries(LAST)) {
    await app.click({ selector: '[role="tab"]', name: new RegExp(`^${tab}`) });
    await app.find(last);
    // Its figures change all the time, and are painted over, so that the page holds still.
    const screenshot = await app.screenshot({ mask: [{ selector: 'main' }] });
    problems[tab] = [screenshot.problems, screenshot.narrowest?.problems];
  }

  // Then
  assert.deepEqual(problems, { Responsiveness: [[], []], Processes: [[], []], Setup: [[], []] });
});

test('opening a session from the Performance page goes back to its chat', { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await AppFolders.make(t).startApp();
  await app.click({ selector: 'button', name: 'Performance' });
  await app.find({ selector: 'section h2', name: 'Typing' });

  // When
  await app.click({ selector: '[data-tab-row]', name: /^Session 1/ });
  await app.find('Prompt');

  // Then
  Screenshots.check({ 'performance-back-to-chat': await app.screenshot() });
});
