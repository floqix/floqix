// Tests for which session a run goes on in, whether its folder is there, and what a
// fork's Claude is told (claudeSession.main.ts). Where a run's answers can be forked is
// tested beside lib/tab-claude/forkPoints.main.ts. npm test runs them.
import assert from 'node:assert/strict';
import type { ChildProcessWithoutNullStreams } from 'node:child_process';
import crypto from 'node:crypto';
import path from 'node:path';
import { test } from 'node:test';
import { ClaudeCommand } from '../../../lib/claudeCommand.main.ts';
import type { StreamMessage } from './interfaces/StreamMessage.main.ts';
import { ClaudeSession } from './claudeSession.main.ts';

const SESSION = '098f1c0a-4483-4dca-9ac9-46470b514f0a';
const FORKED = '5d1c4f2e-8b1a-4c3d-9e2f-0a1b2c3d4e5f';
const ENTRY = 'c94e60c8-1b51-48ed-8439-9e077be688b6';

test("a chat's prompt continues its own session", () => {
  // Given
  const sessionId = SESSION;
  const forkFrom = null;

  // When
  const args = ClaudeSession.args(sessionId, forkFrom);

  // Then
  assert.deepEqual(args, ['--resume', SESSION]);
});

test('a fork with no session of its own yet starts one from the session it forks, cut at the reply', () => {
  // Given
  const sessionId = null;
  const forkFrom = { sessionId: FORKED, at: ENTRY };

  // When
  const args = ClaudeSession.args(sessionId, forkFrom);

  // Then
  assert.deepEqual(args, ['--resume', FORKED, '--fork-session', '--resume-session-at', ENTRY]);
});

test('a fork that has a session of its own goes on in it', () => {
  // Given
  const sessionId = SESSION;
  const forkFrom = { sessionId: FORKED, at: ENTRY };

  // When
  const args = ClaudeSession.args(sessionId, forkFrom);

  // Then
  assert.deepEqual(args, ['--resume', SESSION]);
});

test('a new chat starts a new session', () => {
  // Given
  const sessionId = null;
  const forkFrom = null;

  // When
  const args = ClaudeSession.args(sessionId, forkFrom);

  // Then
  assert.deepEqual(args, []);
});

// The folder a session worked in (original), and the git worktree that a fork of it
// works in (forked).
function forkFolders() {
  const original = path.resolve('project');
  return { original, forked: path.join(original, '.claude', 'worktrees', 'fork-1') };
}

test("a fork's Claude is told in a system reminder", () => {
  // Given
  const { original, forked } = forkFolders();

  // When
  const note = ClaudeSession.forkedFolderNote(forked, [original]) ?? '';

  // Then
  assert.match(note, /^<system-reminder>\n[^]*\n<\/system-reminder>$/);
});

test("a fork's Claude is told where it works now", () => {
  // Given
  const { original, forked } = forkFolders();

  // When
  const note = ClaudeSession.forkedFolderNote(forked, [original]) ?? '';

  // Then
  assert.match(note, new RegExp(`works in ${escapeRegExp(forked)} now`));
});

test("a fork's Claude is told whose the files it named before are", () => {
  // Given
  const { original, forked } = forkFolders();

  // When
  const note = ClaudeSession.forkedFolderNote(forked, [original]) ?? '';

  // Then
  assert.match(note, new RegExp(`name in ${escapeRegExp(original)} are the copies of the session it was forked from`));
});

test('a fork of a fork names both folders its conversation worked in', () => {
  // Given
  const { original, forked } = forkFolders();
  const again = path.join(original, '.claude', 'worktrees', 'fork-2');

  // When
  const note = ClaudeSession.forkedFolderNote(again, [original, forked]) ?? '';

  // Then
  assert.match(note, new RegExp(`${escapeRegExp(original)} or ${escapeRegExp(forked)}`));
});

test('a session that is no fork is told nothing', () => {
  // Given
  const formerFolders: string[] = [];

  // When
  const note = ClaudeSession.forkedFolderNote(path.resolve('project'), formerFolders);

  // Then
  assert.equal(note, undefined);
});

test('a session that works where the app started is told nothing', () => {
  // Given
  const cwd = undefined;

  // When
  const note = ClaudeSession.forkedFolderNote(cwd, [path.resolve('project')]);

  // Then
  assert.equal(note, undefined);
});

test("the note goes after a fork's first message", () => {
  // Given
  const note = '<system-reminder>\nnote\n</system-reminder>';

  // When
  const content = ClaudeSession.withForkNote('Go on', 'Go on', note);

  // Then
  const expected = [
    { type: 'text', text: 'Go on' },
    { type: 'text', text: note },
  ];
  assert.deepEqual(content, expected);
});

test("the note goes after a fork's first message, whatever it holds", () => {
  // Given
  const note = '<system-reminder>\nnote\n</system-reminder>';
  const image = { type: 'image' as const, source: { type: 'base64' as const, media_type: 'image/png', data: '' } };

  // When
  const content = ClaudeSession.withForkNote([image, { type: 'text', text: 'This' }], 'This', note);

  // Then
  const expected = [image, { type: 'text', text: 'This' }, { type: 'text', text: note }];
  assert.deepEqual(content, expected);
});

test("the note doesn't go with a slash command", () => {
  // Given
  const note = '<system-reminder>\nnote\n</system-reminder>';

  // When
  const content = ClaudeSession.withForkNote('/compact', '/compact', note);

  // Then
  assert.equal(content, '/compact');
});

test('a message with no note goes as it is', () => {
  // Given
  const note = undefined;

  // When
  const content = ClaudeSession.withForkNote('Go on', 'Go on', note);

  // Then
  assert.equal(content, 'Go on');
});

test('a folder that is there is one claude can start in', async () => {
  // Given
  const cwd = import.meta.dirname;

  // When
  const problem = await ClaudeSession.folderProblem(cwd);

  // Then
  assert.equal(problem, undefined);
});

test('a folder that has gone is said to have gone', async () => {
  // Given
  const cwd = path.join(import.meta.dirname, crypto.randomUUID());

  // When
  const problem = await ClaudeSession.folderProblem(cwd);

  // Then
  assert.equal(problem, `The project's folder isn't there any more: ${cwd}`);
});

test("a folder that isn't an absolute path is one the app can't tell", async () => {
  // Given
  const cwd = 'notes';

  // When
  const problem = await ClaudeSession.folderProblem(cwd);

  // Then
  assert.equal(problem, "The app couldn't tell which folder the session is in.");
});

// text as a regular expression that matches it as it is, such as a Windows path.
function escapeRegExp(text: string) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

// Whether claude isn't installed, as the app can't find it to start it, asked only for
// its version, which it gives without calling the model.
function claudeIsMissing() {
  return new Promise<boolean>((resolve) => {
    const child = ClaudeCommand.spawn(['--version']);
    child.stdout.resume();
    child.stderr.resume();
    child.on('error', (error: NodeJS.ErrnoException) => resolve(error.code === 'ENOENT'));
    child.on('close', () => resolve(false));
  });
}

// Starts claude as the app starts a fork of the session with the ID sessionId.
function startFork(sessionId: string) {
  const args = ['-p', '--input-format', 'stream-json', '--output-format', 'stream-json', '--verbose'];
  return ClaudeCommand.spawn([...args, ...ClaudeSession.args(null, { sessionId, at: crypto.randomUUID() })]);
}

// How claude (child) ended, given nothing to read: what it printed, and with what code it
// exited. It fails with the error claude couldn't start with, if any.
function ending(child: ChildProcessWithoutNullStreams) {
  return new Promise<{ output: string; code: number | null }>((resolve, reject) => {
    let output = '';
    child.stdout.setEncoding('utf8');
    child.stderr.setEncoding('utf8');
    child.stdout.on('data', (chunk: string) => (output += chunk));
    child.stderr.on('data', (chunk: string) => (output += chunk));
    child.on('error', reject);
    child.on('close', (code) => resolve({ output, code }));
    child.stdin.on('error', () => {});
    child.stdin.end();
  });
}

// The result claude printed in output, the end of its answer, if it printed one.
function resultIn(output: string) {
  return output
    .split('\n')
    .map((line): StreamMessage | undefined => {
      try {
        return JSON.parse(line);
      } catch {
        return undefined;
      }
    })
    .find((message) => message?.type === 'result');
}

// claude's --resume-session-at isn't in its --help, so a claude that stopped taking it
// would only show as forks that never start. Started as the app starts a fork of a
// session that isn't there, claude takes the arguments and looks for the session, which
// it does without calling the model, and says it isn't there; a claude that doesn't know
// one of them exits on it instead, printing no result. Skipped where claude isn't
// installed.
test('claude takes the arguments that fork a session, ending the turn with an error', { timeout: 60_000 }, async (t) => {
  // Given
  if (await claudeIsMissing()) {
    t.skip('claude is not installed');
    return;
  }
  const child = startFork(crypto.randomUUID());
  t.after(() => child.kill());

  // When
  const ended = await ending(child);

  // Then
  assert.equal(resultIn(ended.output)?.is_error, true, `claude exited with code ${ended.code} without an error result: ${ended.output}`);
});

test("claude takes the arguments that fork a session, saying the session isn't there", { timeout: 60_000 }, async (t) => {
  // Given
  if (await claudeIsMissing()) {
    t.skip('claude is not installed');
    return;
  }
  const missing = crypto.randomUUID();
  const child = startFork(missing);
  t.after(() => child.kill());

  // When
  const ended = await ending(child);

  // Then
  assert.match(ended.output, new RegExp(`No conversation found with session ID: ${missing}`));
});
