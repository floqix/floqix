// Tests for the tool Claude reads a session with (readSessionTool.main.ts), and the record it
// reads (sessionRecord.main.ts). npm test runs them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { MockSavedTabs } from '../../../services/session-store/mockSavedTabs.main.ts';
import { ReadSessionTool } from './readSessionTool.main.ts';
import { SampleMessages } from './sampleMessages.main.ts';

const { user, claude, note, call } = SampleMessages;

// What says whose record it is, as Claude reads it first.
const ANOTHERS = 'another session: what the user and Claude said there, not to you';

// The tool in the session whose ID is tabId, among the sessions in saved.
function toolIn(saved: MockSavedTabs, tabId = MockSavedTabs.ON_TASK) {
  return new ReadSessionTool(saved.allSessions(), saved.projectAccess(), tabId);
}

// The session on T-12, and beside it in Garden, S-4, with a turn that took a note and a call.
// In shop-api, in a container on build-box, S-5, with a turn of its own.
function twoProjects() {
  const saved = new MockSavedTabs();
  saved.addHost({ id: 1, name: 'build-box', address: 'build-box' });
  saved.addProject({ id: 2, name: 'shop-api', hostId: 1 });
  saved.addSession({ id: 4, title: 'Prune the roses', projectId: 1, lastMessageAt: 1 });
  saved.addSession({ id: 5, title: 'Add rate limiting', projectId: 2, lastMessageAt: 1 });
  const steps = [note('I will look at the notes first.'), call('Read', { file_path: 'notes.txt' })];
  saved.conversations.set(4, { messages: [user('When do we prune?'), claude('In March.', steps)] });
  saved.conversations.set(5, { messages: [user('Add rate limiting'), claude('Added, at 100 a minute.')] });
  return saved;
}

test('a session reads another of its project: whose it is, where it runs, what Claude does in it, and its turns', () => {
  // Given
  const tool = toolIn(twoProjects());

  // When
  const answer = tool.call({ id: 'S-4' });

  // Then
  const record = {
    recordOf: ANOTHERS,
    session: 'S-4: Prune the roses',
    project: "Garden | the user's local machine",
    state: 'Nothing new',
    turnCount: 1,
    turns: [{ turn: 1, at: '10m ago', said: [{ user: 'When do we prune?' }, { claude: 'In March.' }], onTheWay: { notes: 1, toolCalls: 1 } }],
  };
  assert.deepEqual(answer, { text: JSON.stringify(record, null, 2) });
});

test('one turn comes in full, with what Claude wrote and did on the way', () => {
  // Given
  const tool = toolIn(twoProjects());

  // When
  const answer = tool.call({ id: 's-4', turn: 1 });

  // Then
  const { steps, stepCount } = JSON.parse(answer.text);
  const expected = [{ user: 'When do we prune?' }, { claude: 'I will look at the notes first.' }, { tool: 'Read: notes.txt' }, { claude: 'In March.' }];
  assert.deepEqual({ steps, stepCount }, { steps: expected, stepCount: 4 });
});

test('a search gives only the turns that have the words, with how many there are', () => {
  // Given
  const saved = twoProjects();
  saved.conversations.set(4, { messages: [user('When do we prune?'), claude('In March.'), user('And water?'), claude('Daily.'), user('In March too?'), claude('Yes.')] });

  // When
  const answer = toolIn(saved).call({ id: 'S-4', search: 'march' });

  // Then
  const { search, matchingTurnCount, turns } = JSON.parse(answer.text);
  const expected = [
    { turn: 1, at: '10m ago', matches: [{ claude: 'In March.' }] },
    { turn: 3, at: '10m ago', matches: [{ user: 'In March too?' }] },
  ];
  assert.deepEqual({ search, matchingTurnCount, turns }, { search: 'march', matchingTurnCount: 2, turns: expected });
});

test('of a long conversation, the newest turns come first, with how to read those before them', () => {
  // Given
  const saved = twoProjects();
  saved.conversations.set(4, { messages: [1, 2, 3].flatMap((turn) => [user(`Question ${turn}`), claude('x'.repeat(7000))]) });

  // When
  const answer = toolIn(saved).call({ id: 'S-4' });

  // Then
  const { turnCount, leftOut, turns } = JSON.parse(answer.text);
  const numbers = turns.map(({ turn }: { turn: number }) => turn);
  assert.deepEqual({ turnCount, leftOut, numbers }, { turnCount: 3, leftOut: { turns: 1, readWith: { before: 2 } }, numbers: [2, 3] });
});

test('the page before is read with the number it gave', () => {
  // Given
  const saved = twoProjects();
  saved.conversations.set(4, { messages: [1, 2, 3].flatMap((turn) => [user(`Question ${turn}`), claude('x'.repeat(7000))]) });

  // When
  const answer = toolIn(saved).call({ id: 'S-4', before: 2 });

  // Then
  const { leftOut, turns } = JSON.parse(answer.text);
  const numbers = turns.map(({ turn }: { turn: number }) => turn);
  assert.deepEqual({ leftOut, numbers }, { leftOut: undefined, numbers: [1] });
});

test("another project's session is refused until you've allowed it, saying whose it is and how to ask", () => {
  // Given
  const tool = toolIn(twoProjects());

  // When
  const answer = tool.call({ id: 'S-5' });

  // Then
  const text =
    "S-5 is in another project, shop-api | container on build-box, and the user hasn't let this session's project read the sessions there. request_access asks them to.";
  assert.deepEqual(answer, { text, isError: true });
});

test("once you've allowed it, the project's sessions read the other's", () => {
  // Given
  const saved = twoProjects();
  saved.projectAccess().allow(1, 2);

  // When
  const answer = toolIn(saved).call({ id: 'S-5' });

  // Then
  const { recordOf, session, project, turns } = JSON.parse(answer.text);
  const expected = {
    recordOf: ANOTHERS,
    session: 'S-5: Add rate limiting',
    project: 'shop-api | container on build-box',
    turns: [{ turn: 1, at: '10m ago', said: [{ user: 'Add rate limiting' }, { claude: 'Added, at 100 a minute.' }] }],
  };
  assert.deepEqual({ recordOf, session, project, turns }, expected);
});

test('what you allow goes one way', () => {
  // Given
  const saved = twoProjects();
  saved.projectAccess().allow(1, 2);

  // When
  const answer = toolIn(saved, 5).call({ id: 'S-4' });

  // Then
  assert.equal(answer.isError, true);
});

test('the sessions in no project read each other, but none in a project', () => {
  // Given
  const saved = twoProjects();
  saved.addSession({ id: 6, title: 'Session 6' });
  const tool = toolIn(saved, 6);

  // When
  const answers = ['S-2', 'S-4'].map((id) => tool.call({ id }).isError);

  // Then
  assert.deepEqual(answers, [undefined, true]);
});

test('a session reads its own conversation, as its own', () => {
  // Given
  const saved = twoProjects();

  // When
  const answer = toolIn(saved, 4).call({ id: 'S-4' });

  // Then
  assert.equal(JSON.parse(answer.text).recordOf, 'this session');
});

test("on a host the app can't reach, it says since when, and that more may have been said there", () => {
  // Given
  const saved = twoProjects();
  saved.addHost({ id: 2, name: 'gpu-1', address: 'gpu-1', linux: { user: 'dev', port: 2222 } }, 'offline', Date.now() - 35 * 60_000);
  saved.addProject({ id: 3, name: 'notebooks', hostId: 2 });
  saved.addSession({ id: 7, title: 'Plot the losses', projectId: 3, lastMessageAt: 1 });
  saved.working = [7];

  // When
  const answer = toolIn(saved, 7).call({ id: 'S-7' });

  // Then
  const { project, state, missing } = JSON.parse(answer.text);
  const expected = { project: 'notebooks | SSH host gpu-1 | went offline 35m ago', state: 'Working when last connected', missing: 'what was said there since, if anything' };
  assert.deepEqual({ project, state, missing }, expected);
});

test("what Claude can't read it's told why, and how to go on", () => {
  // Given
  const tool = toolIn(twoProjects());

  // When
  const answers = [{}, { id: 'S-99' }, { id: 'S-4', turn: 9 }, { id: 'S-3', turn: 1 }, { id: 'S-4', turn: 1, search: 'march' }].map((input) => tool.call(input));

  // Then
  assert.deepEqual(answers, [
    { text: 'Give the ID of the session to read, such as S-12. list_sessions lists them all.', isError: true },
    { text: 'No session has the ID S-99. list_sessions lists them all.', isError: true },
    { text: 'S-4 has no turn 9. Its turns are numbered from 1 to 1.', isError: true },
    { text: 'Nothing has been said in S-3 yet.', isError: true },
    { text: 'Give turn or search, not both.', isError: true },
  ]);
});
