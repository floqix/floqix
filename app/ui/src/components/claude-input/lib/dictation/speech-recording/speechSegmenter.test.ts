// Tests for how what you say is split into segments (speechSegmenter.ts). npm test runs
// them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { SpeechSegmenter } from './speechSegmenter.ts';

// Gives segmenter count chunks of audio, each a single sample with its number, all of
// them loud but those in quiet, and gives the segments it made.
function speak(segmenter: SpeechSegmenter, count: number, quiet: number[] = []) {
  const chunks = [...Array(count).keys()];
  return chunks.map((chunk) => segmenter.add(Float32Array.of(chunk), quiet.includes(chunk) ? 0.1 : 0.8)).filter((segment) => segment !== undefined);
}

// The numbers from one to the one before another.
function range(from: number, to: number) {
  return Float32Array.from({ length: to - from }, (_, index) => from + index);
}

test('cuts nothing off before there are 28 seconds', () => {
  // Given
  const segmenter = new SpeechSegmenter();

  // When
  const segments = speak(segmenter, 465);

  // Then
  assert.deepEqual(segments, []);
});

test('cuts 28 seconds in the middle of the quietest moment of their second half', () => {
  // Given
  const segmenter = new SpeechSegmenter();

  // When
  const segments = speak(segmenter, 466, [50, 51, 52, 53, 54, 55, 56, 57, 300, 301, 302, 303, 304, 305]);

  // Then
  assert.deepEqual(segments, [range(0, 303)]);
});

test('puts what comes after the cut in the next segment', () => {
  // Given
  const segmenter = new SpeechSegmenter();
  speak(segmenter, 466, [300, 301, 302, 303, 304, 305]);

  // When
  const rest = segmenter.rest();

  // Then
  assert.deepEqual(rest, range(303, 466));
});

test('has nothing left once the last segment is taken', () => {
  // Given
  const segmenter = new SpeechSegmenter();
  speak(segmenter, 10);
  segmenter.rest();

  // When
  const rest = segmenter.rest();

  // Then
  assert.equal(rest.length, 0);
});
