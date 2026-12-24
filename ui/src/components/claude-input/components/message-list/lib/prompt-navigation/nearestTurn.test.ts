// Tests for finding the message you sent that's closest to what the conversation shows
// (NearestTurn in nearestTurn.ts). npm test runs them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { TurnPlace } from '../interfaces/TurnPlace.ts';
import { NearestTurn } from './nearestTurn.ts';

// Three messages you sent, a line each, with answers of different lengths between them.
const PLACES: TurnPlace[] = [
  { top: 20, bottom: 62 },
  { top: 700, bottom: 742 },
  { top: 900, bottom: 942 },
];

test('the nearest message above is the last one that has scrolled out of view', () => {
  // Given
  const top = 850;

  // When
  const above = NearestTurn.above(PLACES, top);

  // Then
  assert.equal(above, 1);
});

test('a message whose last line you can still read is not above', () => {
  // Given
  const top = 714;

  // When
  const above = NearestTurn.above(PLACES, top);

  // Then
  assert.equal(above, 0);
});

test("a message whose last line the list's edge has cut off counts as out of view", () => {
  // Given
  const top = 716;

  // When
  const above = NearestTurn.above(PLACES, top);

  // Then
  assert.equal(above, 1);
});

test('at the start of the conversation, no message is above', () => {
  // Given
  const top = 0;

  // When
  const above = NearestTurn.above(PLACES, top);

  // Then
  assert.equal(above, -1);
});

test('the nearest message below is the first one under where going to one puts it', () => {
  // Given
  const line = 120;

  // When
  const below = NearestTurn.below(PLACES, line);

  // Then
  assert.equal(below, 1);
});

test('a message that is where going to it puts it, or a pixel short, is not below', () => {
  // Given
  const lines = [700, 699];

  // When
  const below = lines.map((line) => NearestTurn.below(PLACES, line));

  // Then
  assert.deepEqual(below, [2, 2]);
});

test('after the last message, none is below', () => {
  // Given
  const line = 1200;

  // When
  const below = NearestTurn.below(PLACES, line);

  // Then
  assert.equal(below, -1);
});
