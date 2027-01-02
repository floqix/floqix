// Tests for reading the file that says what the mock claude does (mockClaudeCliFeeder.main.ts).
// npm test runs them.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test, type TestContext } from 'node:test';
import { MockClaudeCliFeeder } from './mockClaudeCliFeeder.main.ts';

// A file in a folder of its own, deleted once the test t ends, holding script, as JSON
// when it's an object.
function scriptFile(t: TestContext, script: unknown) {
  const folder = fs.mkdtempSync(path.join(os.tmpdir(), 'mock-claude-'));
  t.after(() => fs.rmSync(folder, { recursive: true, force: true }));
  const file = path.join(folder, 'turns.json');
  fs.writeFileSync(file, JSON.stringify(script));
  return file;
}

// A turn's line, its reply, as read takes it.
const REPLY = { type: 'result', subtype: 'success', is_error: false, result: 'Hi.' };

test("read reads a file's turns, each line given as an object, and its outputs", (t) => {
  // Given
  const file = scriptFile(t, { turns: [[{ at: 2000, line: REPLY }]], outputs: { b1: 'ok\n' } });

  // When
  const script = MockClaudeCliFeeder.read(file);

  // Then
  assert.deepEqual(script, { turns: [[{ at: 2000, line: JSON.stringify(REPLY) }]], outputs: { b1: 'ok\n' } });
});

test("read reads which of claude's requests a line comes after", (t) => {
  // Given
  const file = scriptFile(t, { turns: [[{ at: 2000, line: REPLY, after: 'ask-1' }]] });

  // When
  const script = MockClaudeCliFeeder.read(file);

  // Then
  assert.deepEqual(script.turns, [[{ at: 2000, line: JSON.stringify(REPLY), after: 'ask-1' }]]);
});

test('read takes a file without outputs for one with none', (t) => {
  // Given
  const file = scriptFile(t, { turns: [[{ at: 2000, line: REPLY }]] });

  // When
  const script = MockClaudeCliFeeder.read(file);

  // Then
  assert.deepEqual(script.outputs, {});
});

test("read throws at a file that holds no turns, or turns that aren't lists of { at, line }", (t) => {
  // Given
  const turns = [[{ at: 'soon', line: REPLY }], [{ at: 2000, line: 'text' }], [{ at: 2000, line: REPLY, after: 1 }]];
  const files = [{}, { turns: [] }, ...turns.map((turn) => ({ turns: [turn] }))].map((script) => scriptFile(t, script));

  // When
  const errors = files.map((file) => {
    try {
      MockClaudeCliFeeder.read(file);
      return undefined;
    } catch (error) {
      return error instanceof Error && /doesn't hold \{ turns \}/.test(error.message);
    }
  });

  // Then
  assert.deepEqual(errors, [true, true, true, true, true]);
});

test('read reads the models a file has claude offer', (t) => {
  // Given
  const models = [{ value: 'opus', displayName: 'Opus' }];
  const file = scriptFile(t, { turns: [[{ at: 2000, line: REPLY }]], models });

  // When
  const script = MockClaudeCliFeeder.read(file);

  // Then
  assert.deepEqual(script.models, models);
});

test("read throws at models that aren't a list of objects", (t) => {
  // Given
  const file = scriptFile(t, { turns: [[{ at: 2000, line: REPLY }]], models: ['opus'] });

  // When
  const reading = () => MockClaudeCliFeeder.read(file);

  // Then
  assert.throws(reading, /models/);
});

test("read throws at outputs that aren't each a command's text", (t) => {
  // Given
  const file = scriptFile(t, { turns: [[{ at: 2000, line: REPLY }]], outputs: { b1: 3 } });

  // When
  const reading = () => MockClaudeCliFeeder.read(file);

  // Then
  assert.throws(reading, /outputs/);
});

test("read throws at a file that isn't there", (t) => {
  // Given
  const file = path.join(path.dirname(scriptFile(t, {})), 'missing.json');

  // When
  const reading = () => MockClaudeCliFeeder.read(file);

  // Then
  assert.throws(reading, /ENOENT/);
});
