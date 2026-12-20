// Tests for the room a message has for the images inside it (ImageRoom in
// imageRoom.main.ts). npm test runs them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { ImageRoom } from './imageRoom.main.ts';

test('images go in while there is room for them, up to all of it', () => {
  // Given
  const room = new ImageRoom(10);

  // When
  const taken = [room.take(6), room.take(4), room.take(1)];

  // Then
  assert.deepEqual(taken, [true, true, false]);
});

test('an image too big for the room left takes none of it, so a smaller one after it still goes in', () => {
  // Given
  const room = new ImageRoom(10);
  room.take(6);

  // When
  const taken = [room.take(5), room.take(4)];

  // Then
  assert.deepEqual(taken, [false, true]);
});
