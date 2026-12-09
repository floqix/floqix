// Tests for which session a run goes on in and what a fork's Claude is told
// (claudeSession.main.ts). Where a run's answers can be forked is tested beside
// forkPoints.main.ts. npm test runs them.
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import path from 'node:path';
import { test } from 'node:test';
import { ClaudeCommand } from './claudeCommand.main.ts';
import type { StreamMessage } from './lib/interfaces/StreamMessage.main.ts';
import { ClaudeSession } from './claudeSession.main.ts';

const SESSION = '098f1c0a-4483-4dca-9ac9-46470b514f0a';
const FORKED = '5d1c4f2e-8b1a-4c3d-9e2f-0a1b2c3d4e5f';
const ENTRY = 'c94e60c8-1b51-48ed-8439-9e077be688b6';

test("a chat's prompt continues its own session", () => {
  assert.deepEqual(ClaudeSession.args(SESSION, null), ['--resume', SESSION]);
});

test('a fork with no session of its own yet starts one from the session it forks, cut at the reply', () => {
  assert.deepEqual(ClaudeSession.args(null, { sessionId: FORKED, at: ENTRY }), [
    '--resume',
    FORKED,
    '--fork-session',
    '--resume-session-at',
    ENTRY,
  ]);
});

test('a fork that has a session of its own goes on in it', () => {
  assert.deepEqual(ClaudeSession.args(SESSION, { sessionId: FORKED, at: ENTRY }), ['--resume', SESSION]);
});

test('a new chat starts a new session', () => {
  assert.deepEqual(ClaudeSession.args(null, null), []);
});

test("a fork's Claude is told where it works now, and whose the files it named before are", () => {
  const original = path.resolve('project');
  const forked = path.join(original, '.claude', 'worktrees', 'fork-1');
  const note = ClaudeSession.forkedFolderNote(forked, [original]) ?? '';
  assert.match(note, /^<system-reminder>\n[^]*\n<\/system-reminder>$/);
  assert.match(note, new RegExp(`works in ${escape(forked)} now`));
  assert.match(note, new RegExp(`name in ${escape(original)} are the copies of the session it was forked from`));
  // A fork of a fork names both folders its conversation worked in.
  const again = path.join(original, '.claude', 'worktrees', 'fork-2');
  assert.match(ClaudeSession.forkedFolderNote(again, [original, forked]) ?? '', new RegExp(`${escape(original)} or ${escape(forked)}`));
});

test('a session that is no fork, or works where the app started, is told nothing', () => {
  assert.equal(ClaudeSession.forkedFolderNote(path.resolve('project'), []), undefined);
  assert.equal(ClaudeSession.forkedFolderNote(undefined, [path.resolve('project')]), undefined);
});

test("the note goes after a fork's first message, whatever it holds, but not with a slash command", () => {
  const note = '<system-reminder>\nnote\n</system-reminder>';
  assert.deepEqual(ClaudeSession.withForkNote('Go on', 'Go on', note), [
    { type: 'text', text: 'Go on' },
    { type: 'text', text: note },
  ]);
  const image = { type: 'image' as const, source: { type: 'base64' as const, media_type: 'image/png', data: '' } };
  assert.deepEqual(ClaudeSession.withForkNote([image, { type: 'text', text: 'This' }], 'This', note), [
    image,
    { type: 'text', text: 'This' },
    { type: 'text', text: note },
  ]);
  assert.equal(ClaudeSession.withForkNote('/compact', '/compact', note), '/compact');
  assert.equal(ClaudeSession.withForkNote('Go on', 'Go on', undefined), 'Go on');
});

// text as a regular expression that matches it as it is, such as a Windows path.
function escape(text: string) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

// claude's --resume-session-at isn't in its --help, so a claude that stopped taking it
// would only show as forks that never start. Started as the app starts a fork of a
// session that isn't there, claude takes the arguments and looks for the session, which
// it does without calling the model, and says it isn't there; a claude that doesn't know
// one of them exits on it instead, printing no result. Skipped where claude isn't
// installed.
test('claude takes the arguments that fork a session', { timeout: 60_000 }, async (t) => {
  const missing = crypto.randomUUID();
  const args = ['-p', '--input-format', 'stream-json', '--output-format', 'stream-json', '--verbose'];
  const child = ClaudeCommand.spawn([...args, ...ClaudeSession.args(null, { sessionId: missing, at: crypto.randomUUID() })]);
  t.after(() => child.kill());
  // How claude ended: missing when it isn't installed, or what it printed.
  const ended = await new Promise<{ missing?: boolean; error?: Error; output?: string; code?: number | null }>((resolve) => {
    let output = '';
    child.stdout.setEncoding('utf8');
    child.stderr.setEncoding('utf8');
    child.stdout.on('data', (chunk: string) => (output += chunk));
    child.stderr.on('data', (chunk: string) => (output += chunk));
    child.on('error', (error: NodeJS.ErrnoException) => resolve({ missing: error.code === 'ENOENT', error }));
    child.on('close', (code) => resolve({ output, code }));
    child.stdin.on('error', () => {});
    child.stdin.end();
  });

  if (ended.missing) {
    t.skip('claude is not installed');
    return;
  }
  assert.ifError(ended.error);
  const result = (ended.output ?? '')
    .split('\n')
    .map((line): StreamMessage | undefined => {
      try {
        return JSON.parse(line);
      } catch {
        return undefined;
      }
    })
    .find((message) => message?.type === 'result');
  assert.ok(result, `claude exited with code ${ended.code} without a result: ${ended.output}`);
  assert.equal(result.is_error, true);
  assert.match(ended.output ?? '', new RegExp(`No conversation found with session ID: ${missing}`));
});
