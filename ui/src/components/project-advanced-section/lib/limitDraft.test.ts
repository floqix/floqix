// Tests for a project's limit on its concurrent sessions as you set it in the project's
// settings or New project (limitDraft.ts). npm test runs them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { LimitDraft } from './limitDraft.ts';

test('a project without a limit starts unlimited, with 3 in the field for one', () => {
  // Given
  const maxConcurrentSessions = undefined;

  // When
  const { limited, digits } = LimitDraft.of(maxConcurrentSessions);

  // Then
  assert.deepEqual({ limited, digits }, { limited: false, digits: '3' });
});

test('a project with a limit starts with it', () => {
  // Given
  const maxConcurrentSessions = 5;

  // When
  const { limited, digits } = LimitDraft.of(maxConcurrentSessions);

  // Then
  assert.deepEqual({ limited, digits }, { limited: true, digits: '5' });
});

test('taking the limit off and putting it back keeps its number', () => {
  // Given
  const draft = LimitDraft.of(5);

  // When
  const limits = [draft.withLimited(false).limit(), draft.withLimited(false).withLimited(true).limit()];

  // Then
  assert.deepEqual(limits, [undefined, 5]);
});

test('typing sets a limit, of the digits alone, two at most', () => {
  // Given
  const typed = ['8', 'about 12', '123', ''];

  // When
  const drafts = typed.map((text) => LimitDraft.of(undefined).withTyped(text));

  // Then
  const expected = [
    { limited: true, digits: '8' },
    { limited: true, digits: '12' },
    { limited: true, digits: '12' },
    { limited: true, digits: '' },
  ];
  assert.deepEqual(
    drafts.map(({ limited, digits }) => ({ limited, digits })),
    expected,
  );
});

test('a step changes the number by one, from 1 to 99', () => {
  // Given
  const steps: [number, 1 | -1][] = [
    [3, 1],
    [3, -1],
    [1, -1],
    [99, 1],
  ];

  // When
  const limits = steps.map(([limit, by]) => LimitDraft.of(limit).withStep(by).limit());

  // Then
  assert.deepEqual(limits, [4, 2, 1, 99]);
});

test('a limit can be saved from 1 up, and none at any number', () => {
  // Given
  const drafts = [LimitDraft.of(1), LimitDraft.of(3).withTyped('0'), LimitDraft.of(3).withTyped(''), LimitDraft.of(3).withTyped('').withLimited(false)];

  // When
  const savable = drafts.map((draft) => draft.canSave());

  // Then
  assert.deepEqual(savable, [true, false, false, true]);
});
