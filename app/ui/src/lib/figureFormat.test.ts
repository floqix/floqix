// Tests for how measured figures are written (figureFormat.ts). npm test runs them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { FigureFormat } from './figureFormat.ts';

test('sizes are written briefly', () => {
  // Given
  const sizes = [0, 512 * 1_024, 120 * 1_024 ** 2, 1.5 * 1_024 ** 3, 16 * 1_024 ** 3];

  // When
  const written = sizes.map(FigureFormat.bytes);

  // Then
  assert.deepEqual(written, ['0 bytes', '512 KB', '120 MB', '1.5 GB', '16 GB']);
});

test('shares are written briefly', () => {
  // Given
  const shares = [0, 0.3, 12.4];

  // When
  const written = shares.map(FigureFormat.percent);

  // Then
  assert.deepEqual(written, ['0%', '<1%', '12%']);
});

test('times are written briefly', () => {
  // Given
  const times = [0.4, 16.4, 1_250];

  // When
  const written = times.map((ms) => FigureFormat.ms(ms));

  // Then
  assert.deepEqual(written, ['<1 ms', '16 ms', '1.3 s']);
});
