// Tests for the tool Claude lists your sessions with (listSessionsTool.main.ts), and the
// list it reads (sessionList.main.ts). npm test runs them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { MockSavedTabs } from '../../../services/session-store/mockSavedTabs.main.ts';
import { ListSessionsTool } from './listSessionsTool.main.ts';

const MINUTE = 60_000;
const HOUR = 60 * MINUTE;

// What each session's line holds, as the list starts.
const HEADING = 'ID: title | state | last message or answer | task';

// How long ago, as a Date.now() time.
function ago(ms: number) {
  return Date.now() - ms;
}

// The tool in Session 2, among the sessions in saved.
function toolIn(saved: MockSavedTabs) {
  return new ListSessionsTool(saved.allSessions(), MockSavedTabs.ON_NO_TASK);
}

// Two sessions on the local machine, and two in shop-api, a project in a container on
// build-box, which Claude works in one of.
function onTwoMachines() {
  const saved = new MockSavedTabs();
  saved.addHost({ id: 1, name: 'build-box', address: 'build-box' });
  saved.addProject({ id: 2, name: 'shop-api', hostId: 1 });
  saved.addSession({ id: 4, title: 'Add rate limiting', projectId: 2, lastMessageAt: ago(3 * HOUR), answeredAt: ago(2 * HOUR), unseen: true });
  saved.addSession({ id: 5, title: 'Fix the login', projectId: 2, lastMessageAt: ago(20 * MINUTE) });
  saved.working = [5];
  return saved;
}

// Session 2 and T-12's, and in Garden, with T-12's, 22 more, from S-10, whose last message
// came an hour ago, to S-31, an hour earlier each.
function manySessions() {
  const saved = new MockSavedTabs();
  for (const older of Array(22).keys()) saved.addSession({ id: 10 + older, title: `Bed ${10 + older}`, projectId: 1, lastMessageAt: ago((1 + older) * HOUR) });
  return saved;
}

test('Claude gets every session, wherever it runs, under its project and machine, with those at work first', () => {
  // Given
  const tool = toolIn(onTwoMachines());

  // When
  const answer = tool.call({});

  // Then
  const text = [
    'This session is S-2. The user has 4 sessions.',
    HEADING,
    "No project | the user's local machine\nS-2: Session 2 | Not started yet | never",
    "Garden | the user's local machine\nS-3: Water the tomatoes | Not started yet | never | T-12",
    'shop-api | container on build-box\nS-5: Fix the login | Working | 20m ago\nS-4: Add rate limiting | Unread answer | 2h ago',
  ].join('\n\n');
  assert.deepEqual(answer, { text });
});

test("what the app last knew of a session on a host that's offline says that it may have changed", () => {
  // Given
  const saved = new MockSavedTabs();
  saved.addHost({ id: 1, name: 'gpu-1', address: 'gpu-1', linux: { user: 'dev', port: 22 } }, 'offline', ago(35 * MINUTE));
  saved.addProject({ id: 2, name: 'notebooks', hostId: 1 });
  saved.addSession({ id: 4, title: 'Retrain the classifier', projectId: 2, lastMessageAt: ago(40 * MINUTE) });
  saved.addSession({ id: 5, title: 'Plot the losses', projectId: 2, lastMessageAt: ago(HOUR) });
  saved.working = [4];

  // When
  const answer = toolIn(saved).call({ project: 'notebooks' });

  // Then
  const text = [
    "This session is S-2. 2 of the user's 4 sessions match.",
    HEADING,
    [
      'notebooks | SSH host gpu-1 | went offline 35m ago',
      'S-4: Retrain the classifier | Working when last connected | 40m ago',
      'S-5: Plot the losses | Nothing new | 1h ago',
    ].join('\n'),
  ].join('\n\n');
  assert.deepEqual(answer, { text });
});

test('a project without sessions, and the containers and SSH hosts without a project, are listed too', () => {
  // Given
  const saved = new MockSavedTabs();
  saved.saved = { ...saved.saved, tabs: [] };
  saved.addHost({ id: 1, name: 'build-box', address: 'build-box' });
  saved.addHost({ id: 2, name: 'gpu-1', address: 'gpu-1', linux: { user: 'dev', port: 22 } }, 'none');

  // When
  const answer = toolIn(saved).call({});

  // Then
  const text = [
    'This session is S-2. The user has 0 sessions.',
    HEADING,
    "No project | the user's local machine\nNo sessions",
    "Garden | the user's local machine\nNo sessions",
    'Without a project: container on build-box, SSH host gpu-1 (not set up)',
  ].join('\n\n');
  assert.deepEqual(answer, { text });
});

test('of more than twenty, it lists the most recently active, and says how many it left out, and where', () => {
  // Given
  const tool = toolIn(manySessions());

  // When
  const { text } = tool.call({});

  // Then
  const lines = text.split('\n').map((line) => line.replace(/: Bed.*/, ''));
  assert.deepEqual(lines, [
    'This session is S-2. The user has 24 sessions, and these are the 20 most recently active.',
    '',
    HEADING,
    '',
    "No project | the user's local machine",
    '1 more left out',
    '',
    "Garden | the user's local machine",
    ...Array.from({ length: 20 }, (_, index) => `S-${10 + index}`),
    '3 more left out',
    '',
    'Pass all to list the 4 left out too, or narrow the list with project or state.',
  ]);
});

test('with all, it leaves none out', () => {
  // Given
  const tool = toolIn(manySessions());

  // When
  const { text } = tool.call({ all: true });

  // Then
  assert.deepEqual({ sessions: text.match(/^S-/gm)?.length, leftOut: /left out/.test(text), count: text.split('\n')[0] }, { sessions: 24, leftOut: false, count: 'This session is S-2. The user has 24 sessions.' });
});

test('narrowed to a state, it lists only the projects with a session in it', () => {
  // Given
  const tool = toolIn(onTwoMachines());

  // When
  const answer = tool.call({ state: 'Unread answer' });

  // Then
  const text = ["This session is S-2. 1 of the user's 4 sessions matches.", HEADING, 'shop-api | container on build-box\nS-4: Add rate limiting | Unread answer | 2h ago'].join('\n\n');
  assert.deepEqual(answer, { text });
});

test('when no session matches, it says so', () => {
  // Given
  const tool = toolIn(onTwoMachines());

  // When
  const answer = tool.call({ project: 'shop-api', state: 'Stopped on an error' });

  // Then
  assert.deepEqual(answer, { text: "This session is S-2. None of the user's 4 sessions match." });
});

test('a session names the task it works on only while there is one', () => {
  // Given
  const saved = new MockSavedTabs();
  saved.saved = { ...saved.saved, tasks: [] };

  // When
  const { text } = toolIn(saved).call({ project: 'Garden' });

  // Then
  assert.match(text, /\nS-3: Water the tomatoes \| Not started yet \| never$/);
});

test('a project that there is none of is an error, which says which there are', () => {
  // Given
  const tool = toolIn(new MockSavedTabs());

  // When
  const answer = tool.call({ project: 'Kitchen' });

  // Then
  const text = "No project is called Kitchen. These are the projects, each with its machine:\nNo project | the user's local machine\nGarden | the user's local machine";
  assert.deepEqual(answer, { text, isError: true });
});

test('a state that there is none of is an error, which says which there are', () => {
  // Given
  const tool = toolIn(new MockSavedTabs());

  // When
  const answer = tool.call({ state: 'Sleeping' });

  // Then
  const text = "state must be one of Needs the user's input, Waiting its turn, Working, Stopped on an error, Unread answer, Nothing new, Not started yet.";
  assert.deepEqual(answer, { text, isError: true });
});
