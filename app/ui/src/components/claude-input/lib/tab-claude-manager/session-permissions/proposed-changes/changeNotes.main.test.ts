// Tests for what the chat says of a change whose lines don't say it (changeNotes.main.ts). npm test
// runs them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { ChangeNotes } from './changeNotes.main.ts';
import { UncomparedReasons } from './uncompared-reason/uncomparedReasons.main.ts';

const WRITE = { file_path: '/workspace/CLAUDE.md', content: 'one\n' };
const EDIT = { file_path: '/workspace/CLAUDE.md', old_string: 'one', new_string: 'two' };
const CELL = { notebook_path: '/workspace/rows.ipynb', cell_id: 'cell-1', new_source: 'one' };

const SSH_HOST = { id: 1, name: 'build-box', address: 'build-box', reach: 'dana@build-box:2222', linux: { user: 'dana', port: 2222 } };

test('a file that Claude writes whole says why it could not be compared', () => {
  // Given
  const reasons = ['unreadable', 'too-big', 'not-text'].map((unavailable) => UncomparedReasons.of(unavailable));

  // When
  const notes = reasons.map((why) => ChangeNotes.uncompared(WRITE, 'CLAUDE.md', why));

  // Then
  const shown = "this is Claude's whole version of the file, not only what changes.";
  const expected = [
    `The app couldn't read CLAUDE.md to compare, so ${shown}`,
    `CLAUDE.md is too big to compare, so ${shown}`,
    `CLAUDE.md isn't a text file now, so ${shown}`,
  ];
  assert.deepEqual(notes, expected);
});

test("an edit that can't be compared shows what it replaces, but not where", () => {
  // Given
  const input = EDIT;

  // When
  const note = ChangeNotes.uncompared(input, 'CLAUDE.md', UncomparedReasons.UNMATCHED);

  // Then
  assert.equal(note, "CLAUDE.md doesn't have the text that Claude replaces, so this shows what Claude replaces and with what, but not where in the file.");
});

test("a cell that can't be compared is Claude's whole version of it, and a deleted one can't be shown", () => {
  // Given
  const calls = [CELL, { ...CELL, new_source: '', edit_mode: 'delete' }];

  // When
  const notes = calls.map((input) => ChangeNotes.uncompared(input, 'rows.ipynb', UncomparedReasons.UNMATCHED));

  // Then
  const expected = [
    "rows.ipynb doesn't have the cell that Claude changes, so this is Claude's whole version of the cell, not only what changes.",
    "rows.ipynb doesn't have the cell that Claude changes, so the cell that Claude deletes can't be shown.",
  ];
  assert.deepEqual(notes, expected);
});

test("a file on a host says which host it couldn't be read on", () => {
  // Given
  const host = SSH_HOST;

  // When
  const note = ChangeNotes.uncompared(WRITE, 'CLAUDE.md', UncomparedReasons.UNREAD, host);

  // Then
  assert.equal(note, "The app couldn't read CLAUDE.md on build-box to compare, so this is Claude's whole version of the file, not only what changes.");
});

test('a host whose host server is too old says where to update it, for an SSH host and a container', () => {
  // Given
  const hosts = [SSH_HOST, { id: 2, name: 'studio', address: 'studio' }];

  // When
  const notes = hosts.map((host) => ChangeNotes.uncompared(WRITE, 'CLAUDE.md', UncomparedReasons.of('outdated'), host));

  // Then
  const until = "Until then, this is Claude's whole version of the file, not only what changes.";
  const expected = [
    `The host server on build-box is too old to compare Claude's changes with its files. Update it on the Hosts page. ${until}`,
    `The container studio is too old to compare Claude's changes with its files. Update it on the Hosts page. ${until}`,
  ];
  assert.deepEqual(notes, expected);
});

test('a change of no lines says what comes of it', () => {
  // Given
  const calls = [
    { input: WRITE, text: 'one\n' },
    { input: WRITE, text: 'one\r\n' },
    { input: { ...WRITE, content: '' } },
    { input: CELL, text: '{"cells":[{"source":"one"},{"source":"one"}]}' },
  ];

  // When
  const notes = calls.map(({ input, text }) => ChangeNotes.unchanged(input, text));

  // Then
  const expected = [
    'The file already has exactly this text, so nothing changes.',
    "Only the file's line endings change.",
    'The new file is empty.',
    "The cell's text stays as it is.",
  ];
  assert.deepEqual(notes, expected);
});
