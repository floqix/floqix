// Tests for how the chat names the steps Claude takes (claudeSteps.ts). npm test runs them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { FileChange, ToolStep } from '../../../../lib/bridge.ts';
import { ClaudeSteps } from './claudeSteps.ts';

test("a file in the project's folder is named by its path from there", () => {
  // Given
  // Each file, with the folder it's in.
  const files: [string, string][] = [
    ['C:\\work\\app\\src\\a.ts', 'C:\\work\\app'],
    ['/home/me/app/src/a.ts', '/home/me/app'],
    ['/home/me/app/src/a.ts', '/home/me/app/'],
  ];

  // When
  const named = files.map(([file, folder]) => ClaudeSteps.pathInFolder(file, folder));

  // Then
  assert.deepEqual(named, ['src\\a.ts', 'src/a.ts', 'src/a.ts']);
});

test('the folder matches whichever slashes either path is written with', () => {
  // Given
  const files: [string, string][] = [
    ['C:/work/app/src/a.ts', 'C:\\work\\app'],
    ['C:\\work\\app\\src\\a.ts', 'C:/work/app'],
  ];

  // When
  const named = files.map(([file, folder]) => ClaudeSteps.pathInFolder(file, folder));

  // Then
  assert.deepEqual(named, ['src/a.ts', 'src\\a.ts']);
});

test('a file anywhere else keeps its whole path', () => {
  // Given
  const files: [string, string][] = [
    ['/home/me/notes.md', '/home/me/app'],
    ['/home/me/app-old/a.ts', '/home/me/app'],
    ['/home/me/App/a.ts', '/home/me/app'],
    ['/home/me/app', '/home/me/app'],
  ];

  // When
  const named = files.map(([file, folder]) => ClaudeSteps.pathInFolder(file, folder));

  // Then
  assert.deepEqual(named, ['/home/me/notes.md', '/home/me/app-old/a.ts', '/home/me/App/a.ts', '/home/me/app']);
});

test('without a folder, a path stays whole', () => {
  // Given
  const files: [string, string | undefined][] = [
    ['/home/me/app/a.ts', undefined],
    ['/home/me/app/a.ts', ''],
    ['', '/home/me/app'],
  ];

  // When
  const named = files.map(([file, folder]) => ClaudeSteps.pathInFolder(file, folder));

  // Then
  assert.deepEqual(named, ['/home/me/app/a.ts', '/home/me/app/a.ts', '']);
});

test("a path splits into its folders and its file's name, at either slash", () => {
  // Given
  const paths = ['src\\notes\\a.ts', '/home/me/app/a.ts', 'C:/work\\src/a.ts', 'a.ts'];

  // When
  const parts = paths.map((path) => ClaudeSteps.splitPath(path));

  // Then
  assert.deepEqual(parts, [
    { folders: 'src\\notes\\', name: 'a.ts' },
    { folders: '/home/me/app/', name: 'a.ts' },
    { folders: 'C:/work\\src/', name: 'a.ts' },
    { folders: '', name: 'a.ts' },
  ]);
});

// A file Claude changes, as claude reports it: while the call runs, only the path it
// was called with; once it's done, the change, with the path claude gives (file, its
// path and whether it's new; the rest of the change doesn't matter here).
function write(status: ToolStep['status'], file?: Pick<FileChange, 'path' | 'added'>): ToolStep {
  const change = file && { additions: 0, deletions: 0, patch: '', patchCut: false, ...file };
  return { id: 't1', type: 'tool', tool: 'Edit', kind: 'write', status, input: { file_path: '/home/me/app/src/a.ts' }, ...(change && { file: change }) };
}

// The verb a stopped step's row shows, from its label, or undefined when it has none.
function stoppedVerb(step: ToolStep) {
  const label = ClaudeSteps.stepLabel(step);
  return label && ClaudeSteps.stepVerb(step, label);
}

test('the live row names a file Claude changes by its path from the folder', () => {
  // Given
  // Each step, with the folder Claude works in.
  const steps: [ToolStep, string | undefined][] = [
    [write('running'), '/home/me/app'],
    [write('done', { path: '/home/me/app/src/b.ts', added: false }), '/home/me/app'],
    [write('running'), undefined],
  ];

  // When
  const texts = steps.map(([step, folder]) => ClaudeSteps.liveStepText(step, folder));

  // Then
  assert.deepEqual(texts, ['Editing src/a.ts', 'Edited src/b.ts', 'Editing /home/me/app/src/a.ts']);
});

test('the live row still names a file Claude reads by its name', () => {
  // Given
  const read: ToolStep = { id: 't2', type: 'tool', tool: 'Read', kind: 'tool', status: 'running', input: { file_path: '/home/me/app/src/a.ts' } };

  // When
  const text = ClaudeSteps.liveStepText(read, '/home/me/app');

  // Then
  assert.equal(text, 'Reading a.ts');
});

test("a stopped step whose past tense would claim what it didn't get to do reads as under way", () => {
  // Given
  const edit: ToolStep = { id: 't3', type: 'tool', kind: 'write', tool: 'Edit', status: 'stopped', input: { file_path: 'a.ts' } };

  // When
  const verb = stoppedVerb(edit);

  // Then
  assert.equal(verb, 'Editing');
});

test('a stopped step whose past tense only says it was tried keeps it', () => {
  // Given
  const read: ToolStep = { id: 't4', type: 'tool', kind: 'tool', tool: 'Read', status: 'stopped', input: { file_path: 'a.ts' } };

  // When
  const verb = stoppedVerb(read);

  // Then
  assert.equal(verb, 'Read');
});
