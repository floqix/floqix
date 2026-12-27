// Tests for which of claude's sessions a chat's claude goes on in (claudeSession.main.ts).
// Where a run's answers can be forked is tested beside forkPoints.main.ts. npm test runs
// them.
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import { test } from 'node:test';
import type { StreamMessage } from '../../../../../lib/claude-client/interfaces/StreamMessage.main.ts';
import { TestClaudeProcess } from '../../../../../lib/claude-client/testClaudeProcess.main.ts';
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

// How claude ends, started as the app starts a fork of the session with the ID sessionId, and
// asked nothing: the result it ends its turn with, if it does, and its exit code.
async function endOfFork(sessionId: string) {
  let result: StreamMessage | undefined;
  const claude = new TestClaudeProcess(ClaudeSession.args(null, { sessionId, at: crypto.randomUUID() }), undefined, { turnEnded: (message) => (result = message) });
  const code = await claude.end();
  return { result, code };
}

// claude's --resume-session-at isn't in its --help, so a claude that stopped taking it
// would only show as forks that never start. Started as the app starts a fork of a
// session that isn't there, claude takes the arguments and looks for the session, which
// it does without calling the model, and says it isn't there; a claude that doesn't know
// one of them exits on it instead, printing no result. Skipped where claude isn't
// installed.
test('claude takes the arguments that fork a session, ending the turn with an error', { timeout: 60_000 }, async (t) => {
  // Given
  if (!(await TestClaudeProcess.isInstalled())) {
    t.skip('claude is not installed');
    return;
  }

  // When
  const { result, code } = await endOfFork(crypto.randomUUID());

  // Then
  assert.equal(result?.is_error, true, `claude exited with code ${code} without an error result`);
});

test("claude takes the arguments that fork a session, saying the session isn't there", { timeout: 60_000 }, async (t) => {
  // Given
  if (!(await TestClaudeProcess.isInstalled())) {
    t.skip('claude is not installed');
    return;
  }
  const missing = crypto.randomUUID();

  // When
  const { result } = await endOfFork(missing);

  // Then
  assert.deepEqual(result?.errors, [`No conversation found with session ID: ${missing}`]);
});
