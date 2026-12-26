// Tests for how loud a moment of sound is (loudness.ts). npm test runs them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Loudness } from './loudness.ts';

// A moment of sound at decibels below the loudest there can be.
function soundAt(decibels: number) {
  return new Float32Array(960).fill(10 ** (decibels / 20));
}

test('goes from 0 in a quiet room to 1 right at the microphone, evenly in decibels', () => {
  // Given
  const sounds = [soundAt(-65), soundAt(-40), soundAt(-30), soundAt(-20), soundAt(-5)];

  // When
  const loudness = sounds.map((sound) => Number(Loudness.of(sound).toFixed(2)));

  // Then
  assert.deepEqual(loudness, [0, 0.25, 0.5, 0.75, 1]);
});

test('hears nothing in silence', () => {
  // Given
  const silence = new Float32Array(960);

  // When
  const loudness = Loudness.of(silence);

  // Then
  assert.equal(loudness, 0);
});
