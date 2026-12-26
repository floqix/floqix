// Tests for a task's description as text and chips (chipPieces.ts). npm test runs them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { SlashCommand } from '../../../../../lib/bridge.ts';
import { ChipPieces } from './chipPieces.ts';

const SKILLS: SlashCommand[] = [{ name: 'code-review', description: 'Review the diff', argumentHint: '', aliases: [], kind: 'skill' }];

test('a skill the project has becomes a chip, and the rest stays text', () => {
  // Given
  const text = 'Run /code-review and /code-revew.';

  // When
  const pieces = ChipPieces.fromText(text, SKILLS);

  // Then
  assert.deepEqual(pieces, [
    { kind: 'text', text: 'Run ' },
    { kind: 'skill', name: 'code-review' },
    { kind: 'text', text: ' and /code-revew.' },
  ]);
});

test('the text of the pieces is the text they were made from', () => {
  // Given
  const text = '/code-review first.\nThen /code-review again';

  // When
  const again = ChipPieces.toText(ChipPieces.fromText(text, SKILLS));

  // Then
  assert.equal(again, text);
});

test('a chip stays a chip once its project has no such skill, and a skill named in text becomes one', () => {
  // Given
  const pieces = [
    { kind: 'skill' as const, name: 'deploy' },
    { kind: 'text' as const, text: ' then /code-review' },
  ];

  // When
  const chipped = ChipPieces.withChips(pieces, SKILLS);

  // Then
  assert.deepEqual(chipped, [
    { kind: 'skill', name: 'deploy' },
    { kind: 'text', text: ' then ' },
    { kind: 'skill', name: 'code-review' },
  ]);
});
