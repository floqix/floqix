// Tests for a claude started only for a question or two (oneOffClaude.main.ts).
// npm test runs them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { RecordingClaudeCli } from './claude-client/recordingClaudeCli.main.ts';
import { OneOffClaude } from './oneOffClaude.main.ts';

test('it resolves with what claude answers, and lets claude end', async () => {
  // Given
  const cli = new RecordingClaudeCli();
  const asked = OneOffClaude.ask(cli, (claude) => claude.initializationResult());

  // When
  cli.answer({ subtype: 'success', response: { commands: [] } });
  const came = await asked;

  // Then
  assert.deepEqual({ ...came, timesEnded: cli.timesEnded }, { answer: { commands: [] }, problem: undefined, timesEnded: 1 });
});

test("a request claude doesn't know is answered too, with nothing", async () => {
  // Given
  const cli = new RecordingClaudeCli();
  const asked = OneOffClaude.ask(cli, (claude) => claude.reloadPlugins());

  // When
  cli.answer({ subtype: 'error', error: 'Unsupported control request subtype: reload_plugins' });
  const came = await asked;

  // Then
  assert.deepEqual(came, { answer: undefined, problem: undefined });
});

test("a claude that couldn't start says why, and answers nothing", async () => {
  // Given
  const cli = new RecordingClaudeCli();
  const error = new Error('spawn claude ENOENT');
  const asked = OneOffClaude.ask(cli, async (claude) => [await claude.initializationResult(), await claude.mcpServerStatus()]);

  // When
  cli.emit('error', error);
  const came = await asked;

  // Then
  assert.deepEqual(came, { answer: [undefined, undefined], problem: { kind: 'failed', error } });
});

test('a claude that ends first says how, with why its turn failed and what it said on stderr', async () => {
  // Given
  const cli = new RecordingClaudeCli();
  const asked = OneOffClaude.ask(cli, (claude) => claude.settings());

  // When
  cli.emit('stderr', 'No such ');
  cli.emit('stderr', 'session.\n');
  cli.print({ type: 'result', is_error: true, errors: ['No conversation found', 3, 'with that ID'] });
  cli.emit('close', 1, null);
  const came = await asked;

  // Then
  const problem = { kind: 'ended', code: 1, stderr: 'No such session.\n', failure: 'No conversation found\nwith that ID' };
  assert.deepEqual(came, { answer: undefined, problem });
});

test("a claude that hasn't answered it all in time is given up on, with the answers that came", async (t) => {
  // Given
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const cli = new RecordingClaudeCli();
  const asked = OneOffClaude.ask(cli, (claude) => Promise.all([claude.initializationResult(), claude.settings()]));
  cli.answer({ subtype: 'success', response: { applied: { model: 'opus' } } });

  // When
  t.mock.timers.tick(OneOffClaude.ANSWER_MS);
  const came = await asked;

  // Then
  assert.deepEqual({ ...came, timesEnded: cli.timesEnded }, { answer: [undefined, { applied: { model: 'opus' } }], problem: { kind: 'late' }, timesEnded: 1 });
});
