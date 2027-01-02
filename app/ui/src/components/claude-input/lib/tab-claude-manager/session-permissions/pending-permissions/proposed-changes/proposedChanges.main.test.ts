// Tests for the changes that the chat shows before you answer (proposedChanges.main.ts), compared
// with files in a folder of each test's own, as claude's requests have them. npm test runs them.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { test, type TestContext } from 'node:test';
import { TempFolder } from '../../../../../../../../../host/src/test-helpers/tempFolder.ts';
import type { ToolPermissionAsk } from '../../../../../../../lib/claude-client/interfaces/ToolPermissionAsk.main.ts';
import { ProposedChanges } from './proposedChanges.main.ts';
import type { ToolInput } from '../../../../../../../lib/interfaces/ToolInput.ts';

// A session's folder that holds notes.md, with text, unless it has none.
function folderWith(t: TestContext, text?: string) {
  const folder = TempFolder.make();
  t.after(() => fs.rmSync(folder, { recursive: true, force: true }));
  if (text !== undefined) fs.writeFileSync(path.join(folder, 'notes.md'), text);
  return folder;
}

// claude's request to write notes.md in folder, by the tool named tool, called with input.
function writing(folder: string, tool: string, input: ToolInput): ToolPermissionAsk {
  return { subtype: 'can_use_tool', tool_name: tool, input: { file_path: path.join(folder, 'notes.md'), ...input }, description: 'notes.md' };
}

// Text of so many lines, from line 1 on, with some of them changed (changed, by the line).
function lines(count: number, changed = new Map<number, string>()) {
  return Array.from({ length: count }, (_, index) => `${changed.get(index + 1) ?? `line ${index + 1}`}\n`).join('');
}

test('a file that Claude writes whole shows only what changes, with the lines around it', async (t) => {
  // Given
  const folder = folderWith(t, lines(20));
  const ask = writing(folder, 'Write', { content: lines(20, new Map([[10, 'line ten']])) });

  // When
  const change = await new ProposedChanges(folder).of(ask);

  // Then
  const patch = ['@@ -7,7 +7,7 @@', ' line 7', ' line 8', ' line 9', '-line 10', '+line ten', ' line 11', ' line 12', ' line 13'].join('\n');
  assert.deepEqual(change, { path: 'notes.md', action: 'edit', patch, truncated: false, lineCount: 8, additions: 1, deletions: 1, compared: true });
});

test('an edit shows where in the file it is', async (t) => {
  // Given
  const folder = folderWith(t, lines(20));
  const ask = writing(folder, 'Edit', { old_string: 'line 10', new_string: 'line 10\nline 10 and a half' });

  // When
  const change = await new ProposedChanges(folder).of(ask);

  // Then
  const patch = ['@@ -8,6 +8,7 @@', ' line 8', ' line 9', ' line 10', '+line 10 and a half', ' line 11', ' line 12', ' line 13'].join('\n');
  assert.deepEqual(change, { path: 'notes.md', action: 'edit', patch, truncated: false, lineCount: 7, additions: 1, deletions: 0, compared: true });
});

test("a file that isn't there is created, with every line added", async (t) => {
  // Given
  const folder = folderWith(t);
  const ask = writing(folder, 'Write', { content: 'one\ntwo\n' });

  // When
  const change = await new ProposedChanges(folder).of(ask);

  // Then
  assert.deepEqual(change, { path: 'notes.md', action: 'create', patch: '+one\n+two', truncated: false, lineCount: 2, additions: 2, deletions: 0, compared: true });
});

test('a file that would stay as it is says so', async (t) => {
  // Given
  const folder = folderWith(t, 'one\n');
  const ask = writing(folder, 'Write', { content: 'one\n' });

  // When
  const change = await new ProposedChanges(folder).of(ask);

  // Then
  const note = 'The file already has exactly this text, so nothing changes.';
  assert.deepEqual(change, { path: 'notes.md', action: 'edit', patch: '', truncated: false, lineCount: 0, additions: 0, deletions: 0, compared: true, note });
});

test("a file that can't be compared has Claude's whole version, with no line as added", async (t) => {
  // Given
  const folder = folderWith(t, 'one\0two');
  const ask = writing(folder, 'Write', { content: 'one\ntwo\n' });

  // When
  const change = await new ProposedChanges(folder).of(ask);

  // Then
  const note = "notes.md isn't a text file now, so this is Claude's whole version of the file, not only what changes.";
  assert.deepEqual(change, { path: 'notes.md', action: 'write', patch: ' one\n two', truncated: false, lineCount: 2, additions: 0, deletions: 0, compared: false, note });
});

test("an edit of text the file doesn't have shows what it replaces and with what", async (t) => {
  // Given
  const folder = folderWith(t, 'one\n');
  const ask = writing(folder, 'Edit', { old_string: 'two', new_string: 'three' });

  // When
  const change = await new ProposedChanges(folder).of(ask);

  // Then
  const note = "notes.md doesn't have the text that Claude replaces, so this shows what Claude replaces and with what, but not where in the file.";
  assert.deepEqual(change, { path: 'notes.md', action: 'edit', patch: '-two\n+three', truncated: false, lineCount: 2, additions: 0, deletions: 0, compared: false, note });
});

test("a call that names no file still shows what it would write", async (t) => {
  // Given
  const folder = folderWith(t);
  const ask: ToolPermissionAsk = { subtype: 'can_use_tool', tool_name: 'Write', input: { content: 'one\n' } };

  // When
  const change = await new ProposedChanges(folder).of(ask);

  // Then
  const note = "The app couldn't read this file to compare, so this is Claude's whole version of the file, not only what changes.";
  assert.deepEqual(change, { path: 'this file', action: 'write', patch: ' one', truncated: false, lineCount: 1, additions: 0, deletions: 0, compared: false, note });
});

test('a change that takes too much memory to work out is shown as Claude asked for it', async (t) => {
  // Given
  t.mock.method(console, 'error', () => {});
  const folder = folderWith(t, 'a'.repeat(1_000_000));
  const ask = writing(folder, 'Edit', { old_string: 'a', new_string: 'b'.repeat(100_000), replace_all: true });

  // When
  const change = await new ProposedChanges(folder).of(ask);

  // Then
  assert.equal(change.note, "The app couldn't read notes.md to compare, so this shows what Claude replaces and with what, but not where in the file.");
});
