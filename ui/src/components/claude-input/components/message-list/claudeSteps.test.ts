// Tests for how the chat names the steps Claude takes (claudeSteps.ts). npm test runs them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { FileChange, ToolStep } from '../../../../lib/bridge.ts';
import { ClaudeSteps } from './claudeSteps.ts';

test("a file in the project's folder is named by its path from there", () => {
  assert.equal(ClaudeSteps.pathInFolder('C:\\work\\app\\src\\a.ts', 'C:\\work\\app'), 'src\\a.ts');
  assert.equal(ClaudeSteps.pathInFolder('/home/me/app/src/a.ts', '/home/me/app'), 'src/a.ts');
  assert.equal(ClaudeSteps.pathInFolder('/home/me/app/src/a.ts', '/home/me/app/'), 'src/a.ts');
});

test('the folder matches whichever slashes either path is written with', () => {
  assert.equal(ClaudeSteps.pathInFolder('C:/work/app/src/a.ts', 'C:\\work\\app'), 'src/a.ts');
  assert.equal(ClaudeSteps.pathInFolder('C:\\work\\app\\src\\a.ts', 'C:/work/app'), 'src\\a.ts');
});

test('a file anywhere else keeps its whole path', () => {
  assert.equal(ClaudeSteps.pathInFolder('/home/me/notes.md', '/home/me/app'), '/home/me/notes.md');
  assert.equal(ClaudeSteps.pathInFolder('/home/me/app-old/a.ts', '/home/me/app'), '/home/me/app-old/a.ts');
  assert.equal(ClaudeSteps.pathInFolder('/home/me/App/a.ts', '/home/me/app'), '/home/me/App/a.ts');
  assert.equal(ClaudeSteps.pathInFolder('/home/me/app', '/home/me/app'), '/home/me/app');
});

test('without a folder, a path stays whole', () => {
  assert.equal(ClaudeSteps.pathInFolder('/home/me/app/a.ts', undefined), '/home/me/app/a.ts');
  assert.equal(ClaudeSteps.pathInFolder('/home/me/app/a.ts', ''), '/home/me/app/a.ts');
  assert.equal(ClaudeSteps.pathInFolder('', '/home/me/app'), '');
});

// A file Claude changes, as claude reports it: while the call runs, only the path it
// was called with; once it's done, the change, with the path claude gives (file, its
// path and whether it's new; the rest of the change doesn't matter here).
function write(status: ToolStep['status'], file?: Pick<FileChange, 'path' | 'added'>): ToolStep {
  const change = file && { additions: 0, deletions: 0, patch: '', patchCut: false, ...file };
  return { id: 't1', type: 'tool', tool: 'Edit', kind: 'write', status, input: { file_path: '/home/me/app/src/a.ts' }, ...(change && { file: change }) };
}

test('the live row names a file Claude changes by its path from the folder', () => {
  assert.equal(ClaudeSteps.liveStepText(write('running'), '/home/me/app'), 'Editing src/a.ts');
  assert.equal(ClaudeSteps.liveStepText(write('done', { path: '/home/me/app/src/b.ts', added: false }), '/home/me/app'), 'Edited src/b.ts');
  assert.equal(ClaudeSteps.liveStepText(write('running'), undefined), 'Editing /home/me/app/src/a.ts');
});

test('the live row still names a file Claude reads by its name', () => {
  const read: ToolStep = { id: 't2', type: 'tool', tool: 'Read', kind: 'tool', status: 'running', input: { file_path: '/home/me/app/src/a.ts' } };
  assert.equal(ClaudeSteps.liveStepText(read, '/home/me/app'), 'Reading a.ts');
});

test("a stopped step whose past tense would claim what it didn't get to do reads as under way", () => {
  const edit: ToolStep = { id: 't3', type: 'tool', kind: 'write', tool: 'Edit', status: 'stopped', input: { file_path: 'a.ts' } };
  const editLabel = ClaudeSteps.stepLabel(edit);
  assert.ok(editLabel);
  assert.equal(ClaudeSteps.stepVerb(edit, editLabel), 'Editing');
  const read: ToolStep = { id: 't4', type: 'tool', kind: 'tool', tool: 'Read', status: 'stopped', input: { file_path: 'a.ts' } };
  const readLabel = ClaudeSteps.stepLabel(read);
  assert.ok(readLabel);
  assert.equal(ClaudeSteps.stepVerb(read, readLabel), 'Read');
});
