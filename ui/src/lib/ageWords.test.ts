// Tests for how long ago something was, as a tab's row shows it (ageWords.ts). npm test
// runs them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { AgeWords } from './ageWords.ts';

const MINUTE = 60_000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

test('says an age as briefly as a row has room for, in whole minutes, hours or days', () => {
  // Given
  const ages = [0, MINUTE - 1, MINUTE, 12 * MINUTE + 5, HOUR - 1, 3 * HOUR, DAY - 1, 2 * DAY];

  // When
  const terse = ages.map(AgeWords.terse);

  // Then
  assert.deepEqual(terse, ['now', 'now', '1m', '12m', '59m', '3h', '23h', '2d']);
});

test('says an age in words, as its tooltip does', () => {
  // Given
  const ages = [0, MINUTE - 1, 12 * MINUTE, 3 * HOUR, 2 * DAY];

  // When
  const inWords = ages.map(AgeWords.inWords);

  // Then
  assert.deepEqual(inWords, ['just now', 'just now', '12m ago', '3h ago', '2d ago']);
});

test("an age's words hold until its next whole minute, hour or day", () => {
  // Given
  const ages = [0, 12 * MINUTE + 5, HOUR, 3 * HOUR + MINUTE, 2 * DAY + HOUR];

  // When
  const left = ages.map(AgeWords.untilChange);

  // Then
  assert.deepEqual(left, [MINUTE, MINUTE - 5, HOUR, HOUR - MINUTE, DAY - HOUR]);
});
