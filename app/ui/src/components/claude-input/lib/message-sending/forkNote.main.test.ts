// Tests for what a fork's Claude is told (forkNote.main.ts). npm test runs them.
import assert from 'node:assert/strict';
import path from 'node:path';
import { test } from 'node:test';
import { ForkNote } from './forkNote.main.ts';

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
  const note = ForkNote.of(forked, [original]) ?? '';

  // Then
  assert.match(note, /^<system-reminder>\n[^]*\n<\/system-reminder>$/);
});

test("a fork's Claude is told where it works now", () => {
  // Given
  const { original, forked } = forkFolders();

  // When
  const note = ForkNote.of(forked, [original]) ?? '';

  // Then
  assert.match(note, new RegExp(`works in ${escapeRegExp(forked)} now`));
});

test("a fork's Claude is told whose the files it named before are", () => {
  // Given
  const { original, forked } = forkFolders();

  // When
  const note = ForkNote.of(forked, [original]) ?? '';

  // Then
  assert.match(note, new RegExp(`name in ${escapeRegExp(original)} are the copies of the session it was forked from`));
});

test('a fork of a fork names both folders its conversation worked in', () => {
  // Given
  const { original, forked } = forkFolders();
  const again = path.join(original, '.claude', 'worktrees', 'fork-2');

  // When
  const note = ForkNote.of(again, [original, forked]) ?? '';

  // Then
  assert.match(note, new RegExp(`${escapeRegExp(original)} or ${escapeRegExp(forked)}`));
});

test('a session that is no fork is told nothing', () => {
  // Given
  const formerFolders: string[] = [];

  // When
  const note = ForkNote.of(path.resolve('project'), formerFolders);

  // Then
  assert.equal(note, undefined);
});

test('a session that works where the app started is told nothing', () => {
  // Given
  const cwd = undefined;

  // When
  const note = ForkNote.of(cwd, [path.resolve('project')]);

  // Then
  assert.equal(note, undefined);
});

test("the note goes after a fork's first message", () => {
  // Given
  const note = '<system-reminder>\nnote\n</system-reminder>';

  // When
  const content = ForkNote.withNote('Go on', 'Go on', note);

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
  const content = ForkNote.withNote([image, { type: 'text', text: 'This' }], 'This', note);

  // Then
  const expected = [image, { type: 'text', text: 'This' }, { type: 'text', text: note }];
  assert.deepEqual(content, expected);
});

test("the note doesn't go with a slash command", () => {
  // Given
  const note = '<system-reminder>\nnote\n</system-reminder>';

  // When
  const content = ForkNote.withNote('/compact', '/compact', note);

  // Then
  assert.equal(content, '/compact');
});

test('a message with no note goes as it is', () => {
  // Given
  const note = undefined;

  // When
  const content = ForkNote.withNote('Go on', 'Go on', note);

  // Then
  assert.equal(content, 'Go on');
});

// text as a regular expression that matches it as it is, such as a Windows path.
function escapeRegExp(text: string) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}
