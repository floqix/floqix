// Tests for how the chat names the steps Claude takes (stepLabels.ts). npm test runs them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { ToolStep } from '../../../../../../lib/bridge.ts';
import type { ChangedFile } from '../../../../../../lib/interfaces/ChangedFile.ts';
import { StepLabels } from './stepLabels.ts';

// A file Claude changes, as claude reports it: while the call runs, only the path it
// was called with; once it's done, the change, with the path claude gives (file, its
// path and whether it's new; the rest of the change doesn't matter here).
function write(status: ToolStep['status'], file?: ChangedFile): ToolStep {
  const change = file && { additions: 0, deletions: 0, patch: '', patchCut: false, ...file };
  return { id: 't1', type: 'tool', tool: 'Edit', kind: 'write', status, input: { file_path: '/home/me/app/src/a.ts' }, ...(change && { file: change }) };
}

// The verb a stopped step's row shows, from its label, or undefined when it has none.
function stoppedVerb(step: ToolStep) {
  const label = StepLabels.stepLabel(step);
  return label && StepLabels.stepVerb(step, label);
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
  const texts = steps.map(([step, folder]) => StepLabels.liveStepText(step, folder));

  // Then
  assert.deepEqual(texts, ['Editing src/a.ts', 'Edited src/b.ts', 'Editing /home/me/app/src/a.ts']);
});

test('the live row still names a file Claude reads by its name', () => {
  // Given
  const read: ToolStep = { id: 't2', type: 'tool', tool: 'Read', kind: 'tool', status: 'running', input: { file_path: '/home/me/app/src/a.ts' } };

  // When
  const text = StepLabels.liveStepText(read, '/home/me/app');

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
