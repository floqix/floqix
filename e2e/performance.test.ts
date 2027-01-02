// The Performance page, which the sidebar's Performance row opens in the chat's place, to
// find what makes the app slow (see app/ui/src/components/performance-monitor/). What it
// shows is what it measures as the test runs, such as how long the click that opened it
// took, which differs from one run to the next, and with it which rows and tables show,
// and which of its tabs are marked, so its tests check what it's made of, the sections
// under each of its tabs, and how they're laid out, rather than a screenshot. Only its Events
// tab, which lists what the event buses received, has screenshots, of events that the tests add.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { ProcessEventLostEvent } from '../app/host/src/bus-events/processEventLostEvent.ts';
import { SessionStateChangedEvent } from '../app/host/src/bus-events/sessionStateChangedEvent.ts';
import { App } from './lib/app/app.ts';
import type { Target } from './lib/app/interfaces/Target.ts';
import { AppFolders } from './lib/app-folders/appFolders.ts';
import { HeldEvents } from './lib/held-events/heldEvents.ts';
import { Screenshots } from './lib/screenshots/screenshots.ts';
import { Turn } from './lib/turn.ts';

const TIMEOUT = 300_000;

// The centre panel beside the sidebar, with the chat or the page in its place.
const CENTRE_PANEL = { selector: 'main' };

// The centre panel, with the page or chat in it and any banner over it.
const MAIN = { selector: 'main' };

// The Events tab's table of events, and the panel with the metadata of the one that's open.
const EVENT_BUS = { selector: 'section', name: 'Event bus' };
const EVENT_PANEL = { selector: 'aside', name: 'SessionStateChangedEvent' };

// The first of the events that addEvents adds, and what the tab says while there are none.
const FIRST_EVENT = { selector: 'table button', pattern: /^ProcessEventLostEvent/ };
const NO_EVENTS = { selector: 'section p', pattern: /^No events yet/ };

// How the Events tab is waited for. On a busy machine, the host server on the local machine can take
// longer to start than the 10 seconds that the tab gives it. The tab then says so, and reads the
// events there only once you press Refresh, so the wait presses it, for up to three minutes.
const HOST_SERVER_STARTING = {
  limit: 180_000,
  retry: { selector: 'button', name: 'Refresh', within: { selector: 'section', pattern: /Floqix's host server there didn't answer/ } },
};

// What came of a Refresh, which the tab says for a few seconds.
const REFRESHED = { selector: '[role="status"]', within: EVENT_BUS };

// Slow code in the page, which takes 120 ms over each key, so that every run has slow keys
// and long animation frames to show.
const SLOW_KEYS = `addEventListener('keydown', function slowKey() { for (const end = performance.now() + 120; performance.now() < end; ); }) ?? true`;

// What comes last under each of the page's tabs, once its figures are in.
const LAST = {
  Responsiveness: { selector: 'table', name: 'The code that ran longest in long animation frames' },
  Processes: { selector: 'table', name: 'IPC messages between the page and the main process' },
  Setup: { selector: 'section h2', name: 'Page' },
  Events: NO_EVENTS,
};

// The page's tabs, which a screenshot leaves out, as they're marked by what the page measured.
const TABS = { selector: '[aria-label="What the page shows"]' };

// A window with room for all the columns of the Events tab's table, and for the panel beside it.
const WIDE = { width: 1200, height: 700 };

// A turn that a session did on the morning of the test, in which Claude asked for your permission:
// each state it was in, when that event came, in UTC, and how long it was on the event bus, in ms.
const TURN: { state: string; previous?: string; at: string; for: number }[] = [
  { state: 'running', at: '09:12:40.118', for: 1 },
  { state: 'requires_action', previous: 'running', at: '09:13:05.402', for: 2 },
  { state: 'running', previous: 'requires_action', at: '09:13:21.950', for: 1 },
  { state: 'idle', previous: 'running', at: '09:13:48.007', for: 1 },
];

// The sessions of an app with an SSH host, build-box, and a container on another remote host,
// potting-shed, neither of which it can reach.
const OFFLINE_HOSTS_SESSIONS = {
  tabs: [{ id: 1, title: 'Session 1' }],
  selectedId: 1,
  nextId: 2,
  projects: [],
  nextProjectId: 1,
  hosts: [
    { id: 1, name: 'build-box', address: 'build-box', reach: 'floqix@build-box:2222 ssh-ed25519 AAAA', linux: { user: 'me', port: 2222 } },
    { id: 2, name: 'potting-shed', address: 'potting-shed', reach: 'claude@potting-shed:2222 ssh-ed25519 AAAA' },
  ],
  nextHostId: 3,
};

// Adds that turn's events to the event store of the app in folders, after one of another type.
function addEvents(folders: AppFolders) {
  const store = folders.eventStore();
  const lostAt = Date.parse('2026-12-01T08:57:02.300Z');
  store.add(new ProcessEventLostEvent('floqix-e2e-tab1'), { receivedAt: lostAt, removedAt: lostAt });
  for (const { state, previous, at, for: stayed } of TURN) {
    const receivedAt = Date.parse(`2026-12-01T${at}Z`);
    store.add(new SessionStateChangedEvent('floqix-e2e-tab1', 'c94e2f60-7a1b-4d35-8e0f-16b3a5d9c872', state, previous), { receivedAt, removedAt: receivedAt + stayed });
  }
}

// Opens the Performance page's Events tab in app, and waits until it shows what it has read, such
// as the first event.
async function openEvents(app: App, read: Target) {
  await app.click({ selector: 'button', name: 'Performance' });
  await app.click({ selector: '[role="tab"]', name: 'Events' });
  await app.find(read, HOST_SERVER_STARTING);
  await app.waitUntilGone(REFRESHED);
}

test("the sidebar's Performance row opens the Performance page, with its sections under four tabs", { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await AppFolders.make(t).startApp();

  // When
  await app.click({ selector: 'button', name: 'Performance' });
  await app.find({ selector: 'section h2', name: 'Typing' });
  const responsiveness = await app.texts({ selector: 'section h2' });
  // A tab's name ends with what its indicator means while it has one, such as Processes,
  // worth a look.
  await app.click({ selector: '[role="tab"]', pattern: /^Processes/ });
  // The tab's last section, which shows once the main process has given its first reading.
  await app.find({ selector: 'section h2', name: 'Main process' });
  // CPU's heading says how many cores the machine has, such as CPU · 4 cores.
  const processes = (await app.texts({ selector: 'section h2' })).map((title) => title.replace(/ · \d+ cores?$/, ''));
  await app.click({ selector: '[role="tab"]', pattern: /^Setup/ });
  await app.find({ selector: 'section h2', name: 'Setup' });
  const setup = await app.texts({ selector: 'section h2' });
  await app.click({ selector: '[role="tab"]', name: 'Events' });
  await app.find({ selector: 'section h2', name: 'Event bus' });
  const events = await app.texts({ selector: 'section h2' });

  // Then
  const expected = {
    responsiveness: ['Typing', 'Long animation frames', 'React renders'],
    processes: ['CPU', 'Processes', 'Main process'],
    setup: ['Setup', 'Page'],
    events: ['Event bus'],
  };
  assert.deepEqual({ responsiveness, processes, setup, events }, expected);
});

test("each of the Performance page's tabs is laid out right, in the narrowest window too", { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await AppFolders.make(t).startApp();
  await app.until('the page to take its time over each key', SLOW_KEYS);
  await app.click({ name: 'Prompt' });
  for (const letter of 'beds') await app.press(letter);
  await app.click({ selector: 'button', name: 'Performance' });

  // When
  const problems = new Map<string, unknown[]>();
  for (const [tab, last] of Object.entries(LAST)) {
    await app.click({ selector: '[role="tab"]', pattern: new RegExp(`^${tab}`) });
    await app.find(last, HOST_SERVER_STARTING);
    // Its figures change all the time, and are painted over, so that the page holds still.
    const screenshot = await app.screenshot({ mask: [{ selector: 'main' }] });
    problems.set(tab, [screenshot.problems, screenshot.narrowest?.problems]);
  }

  // Then
  assert.deepEqual(Object.fromEntries(problems), { Responsiveness: [[], []], Processes: [[], []], Setup: [[], []], Events: [[], []] });
});

test('the Events tab says that there are no events yet, until the event bus has had one', { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await AppFolders.make(t).startApp();

  // When
  await openEvents(app, NO_EVENTS);

  // Then
  Screenshots.check({ 'performance-no-events': await app.screenshot({ mask: [TABS], crops: [{ component: 'performance-monitor/components/events-section', name: 'empty', of: [EVENT_BUS] }] }) });
});

test('Refresh on the Events tab lists an event that has come in since, the one still on the event bus first', { timeout: TIMEOUT }, async (t) => {
  // Given
  const folders = AppFolders.make(t);
  addEvents(folders);
  const app = await folders.startApp();
  await app.resize(WIDE.width, WIDE.height);
  await openEvents(app, FIRST_EVENT);

  // When
  // It comes in only now, as what's on the bus as the host server first opens the store was left
  // there by one that was killed, so it counts as removed. The tab reads it only on Refresh, which
  // says what came of that for a few seconds, and then when it was.
  const event = new SessionStateChangedEvent('floqix-e2e-tab2', '5a0c7be1-3d42-4f8e-9b16-d27c40e8f3a5', 'running', undefined);
  folders.eventStore().add(event, { receivedAt: App.NOW - 5_000 });
  await app.click({ selector: 'button', name: 'Refresh' });
  await app.find({ name: '1 new event' });
  await app.find({ name: 'Updated just now' });

  // Then
  Screenshots.check({ 'performance-events': await app.screenshot({ mask: [TABS], crops: [{ component: '', name: 'centre-panel-performance', of: [CENTRE_PANEL] }, { component: 'sidebar', name: 'performance-row-selected', of: [{ selector: 'nav button', name: 'Performance' }] }, { component: 'performance-monitor', name: 'events-tab', of: [MAIN] }, { component: 'performance-monitor/components/events-section', name: 'table', of: [EVENT_BUS] }] }) });
});

test("the Events tab names the SSH host and the container that it couldn't reach, as events may be missing", { timeout: TIMEOUT }, async (t) => {
  // Given
  const folders = AppFolders.make(t);
  folders.sessions(OFFLINE_HOSTS_SESSIONS);
  addEvents(folders);
  const app = await folders.startApp({ args: new HeldEvents(folders, []).args });
  // High enough for the whole table, which has each event's dates under its type at this width.
  await app.resize(800, 720);

  // When
  await openEvents(app, FIRST_EVENT);
  await app.find({ name: 'Some events may be missing' });

  // Then
  Screenshots.check({ 'performance-events-hosts-offline': await app.screenshot({ mask: [TABS], crops: [{ component: 'performance-monitor/components/events-section', name: 'hosts-offline', of: [EVENT_BUS] }] }) });
});

test('a click on an event opens its metadata beside the table, or over it in the narrowest window', { timeout: TIMEOUT }, async (t) => {
  // Given
  const folders = AppFolders.make(t);
  addEvents(folders);
  const app = await folders.startApp();
  await app.resize(WIDE.width, WIDE.height);
  await openEvents(app, FIRST_EVENT);

  // When
  await app.click({ selector: 'table button', pattern: /09:13:05\.402$/ });
  await app.find({ name: 'Metadata' });
  const beside = await app.screenshot({ mask: [TABS], crops: [{ component: 'performance-monitor/components/event-panel', name: 'beside-the-table', of: [EVENT_PANEL] }, { component: 'common', name: 'side-panel-beside', of: [EVENT_PANEL] }] });
  await app.resize(App.NARROWEST, 600);
  const over = await app.screenshot({ crops: [{ component: 'performance-monitor/components/event-panel', name: 'narrowest', of: [EVENT_PANEL] }, { component: 'common', name: 'side-panel-covering', of: [EVENT_PANEL] }] });

  // Then
  Screenshots.check({ 'performance-event-metadata': beside, 'performance-event-metadata-narrow': over });
});

test('the Events tab has a message that you send, which the app puts on an event bus of its own', { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await AppFolders.make(t).startApp({ claude: [new Turn().reply('The beds are watered.').lines] });

  // When
  await app.send('How are the beds?');
  await app.click({ selector: 'button', name: 'Performance' });
  await app.click({ selector: '[role="tab"]', pattern: /^Events/ });
  await app.click({ selector: 'table button', pattern: /^MessageSentEvent/ });
  await app.find({ name: 'Metadata' });
  const [metadata = ''] = await app.texts({ selector: 'pre' });

  // Then
  assert.equal(JSON.parse(metadata).message.prompt, 'How are the beds?');
});

test('opening a session from the Performance page goes back to its chat', { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await AppFolders.make(t).startApp();
  await app.click({ selector: 'button', name: 'Performance' });
  await app.find({ selector: 'section h2', name: 'Typing' });

  // When
  await app.click({ selector: '[data-tab-row]', pattern: /^Session 1/ });
  await app.find({ name: 'Prompt' });

  // Then
  Screenshots.check({ 'performance-back-to-chat': await app.screenshot() });
});
