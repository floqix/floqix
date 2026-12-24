// Tests for how what you say is cut into stretches (stretchCutter.ts). npm test runs them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { StretchCutter } from './stretchCutter.ts';

// Gives cutter count pieces of sound, each a single sample with its number, all of them
// loud but those in quiet, and gives the stretches it cut.
function speak(cutter: StretchCutter, count: number, quiet: number[] = []) {
  const pieces = [...Array(count).keys()];
  return pieces.map((piece) => cutter.add(Float32Array.of(piece), quiet.includes(piece) ? 0.1 : 0.8)).filter((stretch) => stretch !== undefined);
}

// The numbers from one to the one before another.
function range(from: number, to: number) {
  return Float32Array.from({ length: to - from }, (_, index) => from + index);
}

test('cuts nothing off before there are 28 seconds', () => {
  // Given
  const cutter = new StretchCutter();

  // When
  const stretches = speak(cutter, 465);

  // Then
  assert.deepEqual(stretches, []);
});

test('cuts 28 seconds in the middle of the quietest moment of their second half', () => {
  // Given
  const cutter = new StretchCutter();

  // When
  const stretches = speak(cutter, 466, [50, 51, 52, 53, 54, 55, 56, 57, 300, 301, 302, 303, 304, 305]);

  // Then
  assert.deepEqual(stretches, [range(0, 303)]);
});

test('puts what comes after the cut in the next stretch', () => {
  // Given
  const cutter = new StretchCutter();
  speak(cutter, 466, [300, 301, 302, 303, 304, 305]);

  // When
  const rest = cutter.rest();

  // Then
  assert.deepEqual(rest, range(303, 466));
});

test('has nothing left once the last stretch is taken', () => {
  // Given
  const cutter = new StretchCutter();
  speak(cutter, 10);
  cutter.rest();

  // When
  const rest = cutter.rest();

  // Then
  assert.equal(rest.length, 0);
});
