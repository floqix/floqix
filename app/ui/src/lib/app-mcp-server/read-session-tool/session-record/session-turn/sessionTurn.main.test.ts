// Tests for the turns of a conversation, as Claude reads them (sessionTurn.main.ts). npm test
// runs them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { SampleMessages } from '../../sampleMessages.main.ts';
import { SessionTurn } from './sessionTurn.main.ts';

const { user, claude, stopped, note, call } = SampleMessages;

test('a turn starts at each message of yours but one you steer into it, and has all that came of it', () => {
  // Given
  const messages = [user('Fix the login'), claude('Fixed.'), user('Add a test'), user('For the timeout too', { steerId: 's1' }), claude('Added both.'), claude('The build finished.')];

  // When
  const turns = SessionTurn.of({ messages });

  // Then
  assert.deepEqual(
    turns.map((turn) => turn.onPage()),
    [
      { turn: 1, at: '10m ago', said: [{ user: 'Fix the login' }, { claude: 'Fixed.' }] },
      { turn: 2, at: '10m ago', said: [{ user: 'Add a test' }, { user: 'For the timeout too' }, { claude: 'Added both.' }, { claude: 'The build finished.' }] },
    ],
  );
});

test('what Claude said before your first message is a turn too', () => {
  // Given
  const messages = [claude('Where were we?'), user('At the login')];

  // When
  const turns = SessionTurn.of({ messages });

  // Then
  assert.deepEqual(
    turns.map((turn) => turn.onPage()),
    [
      { turn: 1, at: 'just now', said: [{ claude: 'Where were we?' }] },
      { turn: 2, at: '10m ago', said: [{ user: 'At the login' }] },
    ],
  );
});

test('on a page, a turn has the files of your message by name, and says how much Claude wrote and did on the way', () => {
  // Given
  const steps = [note('I will look at the notes first.'), call('Read', { file_path: 'notes.txt' }), call('Bash', { command: 'npm test' })];
  const messages = [user('Sum these up', { files: [{ name: 'notes.txt', size: 10, path: '/projects/garden/notes.txt' }] }), claude('They are about a garden.', steps)];

  // When
  const [turn] = SessionTurn.of({ messages });

  // Then
  assert.deepEqual(turn.onPage(), {
    turn: 1,
    at: '10m ago',
    said: [{ user: 'Sum these up', files: ['notes.txt'] }, { claude: 'They are about a garden.' }],
    onTheWay: { notes: 1, toolCalls: 2 },
  });
});

test('in full, a turn has each note and call in the order they came, but no thinking and nothing of a subagent', () => {
  // Given
  const steps = [
    { id: 'thinking', type: 'thinking' as const, text: 'Perhaps the notes.' },
    note('I will look at the notes first.'),
    call('Agent', { description: 'Find the notes' }),
    { ...call('Grep', { pattern: 'garden' }), parent: 'agent' },
    call('Bash', { command: 'npm test' }, { status: 'failed', exitCode: 1 }),
  ];
  const messages = [user('Sum up the notes'), claude('They are about a garden.', steps)];

  // When
  const [turn] = SessionTurn.of({ messages });

  // Then
  assert.deepEqual(turn.steps(1000), [
    { user: 'Sum up the notes' },
    { claude: 'I will look at the notes first.' },
    { tool: 'Agent: Find the notes' },
    { tool: 'Bash: npm test', state: 'exit code 1' },
    { claude: 'They are about a garden.' },
  ]);
});

test('a turn with no answer has all that Claude wrote, and how it ended', () => {
  // Given
  const steps = [note('I will look at the notes first.'), call('Read', { file_path: 'notes.txt' })];
  const messages = [user('Sum up the notes'), stopped(steps), user('Go on'), { role: 'error' as const, text: 'API Error: 529 Overloaded' }];

  // When
  const turns = SessionTurn.of({ messages });

  // Then
  assert.deepEqual(
    turns.map((turn) => turn.onPage().said),
    [
      [{ user: 'Sum up the notes' }, { claude: 'I will look at the notes first.' }, { stopped: 'The user stopped Claude.' }],
      [{ user: 'Go on' }, { error: 'API Error: 529 Overloaded' }],
    ],
  );
});

test('the turn Claude is still at work on says so, with what it has done so far', () => {
  // Given
  const steps = [note('I will look at the notes first.'), call('Read', { file_path: 'notes.txt' }, { status: 'running' })];

  // When
  const turns = SessionTurn.of({ messages: [user('Fix the login'), claude('Fixed.'), user('Sum up the notes')], steps });

  // Then
  assert.deepEqual(
    turns.map((turn) => turn.onPage()),
    [
      { turn: 1, at: '10m ago', said: [{ user: 'Fix the login' }, { claude: 'Fixed.' }] },
      {
        turn: 2,
        at: '10m ago',
        underWay: true,
        said: [{ user: 'Sum up the notes' }, { claude: 'I will look at the notes first.' }],
        onTheWay: { notes: 0, toolCalls: 1 },
      },
    ],
  );
});

test('a question Claude asked is part of what was said, with your answer, or what you wrote in its place', () => {
  // Given
  const questions = [{ question: 'Which layout?' }, { question: 'Which colour?' }];
  const steps = [
    call('AskUserQuestion', { questions }, { kind: 'question', answers: { 'Which layout?': 'Two columns', 'Which colour?': 'Green' } }),
    call('AskUserQuestion', { questions: [{ question: 'Now?' }] }, { kind: 'question', reply: 'Later, first the login.' }),
  ];

  // When
  const [turn] = SessionTurn.of({ messages: [user('Make a page'), claude('Made.', steps)] });

  // Then
  assert.deepEqual(turn.onPage().said, [
    { user: 'Make a page' },
    { claudeAsked: 'Which layout?' },
    { user: 'Two columns' },
    { claudeAsked: 'Which colour?' },
    { user: 'Green' },
    { claudeAsked: 'Now?' },
    { user: 'Later, first the login.' },
    { claude: 'Made.' },
  ]);
});

test('a turn that has the words searched for has only those places, the first five, and says how many more there are', () => {
  // Given
  const calls = Array.from({ length: 6 }, (_, index) => call('Bash', { command: `npm test beds-${index}` }));
  const messages = [user('Test the beds'), claude('They pass.', calls)];

  // When
  const [turn] = SessionTurn.of({ messages });

  // Then
  assert.deepEqual(turn.matching('beds'), {
    turn: 1,
    at: '10m ago',
    matches: [{ user: 'Test the beds' }, ...[0, 1, 2, 3].map((index) => ({ tool: `Bash: npm test beds-${index}` }))],
    matchesLeftOut: 2,
  });
});

test('a turn without the words searched for matches nothing', () => {
  // Given
  const [turn] = SessionTurn.of({ messages: [user('Fix the login'), claude('Fixed.')] });

  // When
  const matching = turn.matching('garden');

  // Then
  assert.equal(matching, undefined);
});
