// Tests for how much of an image has come (downloadProgress.main.ts), from the lines Docker
// says as it downloads one, as Docker 29 said them. npm test runs them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { PullLine } from '../../../../../../../../../../lib/interfaces/PullLine.main.ts';
import { DownloadProgress } from './downloadProgress.main.ts';

// What a download has come to once Docker has said lines.
function progressOf(lines: PullLine[]) {
  const progress = new DownloadProgress();
  for (const line of lines) progress.read(line);
  return { received: progress.received(), size: progress.size(), whole: progress.isWhole() };
}

test('adds up what has come of each layer, and how big those are that Docker has started on', () => {
  // Given
  const lines: PullLine[] = [
    { status: 'Pulling from floqix/floqix', id: 'latest' },
    { status: 'Pulling fs layer', progressDetail: {}, id: 'a' },
    { status: 'Pulling fs layer', progressDetail: {}, id: 'b' },
    { status: 'Pulling fs layer', progressDetail: {}, id: 'c' },
    { status: 'Downloading', progressDetail: { current: 10, total: 100 }, id: 'a' },
    { status: 'Downloading', progressDetail: { current: 20, total: 300 }, id: 'b' },
    { status: 'Downloading', progressDetail: { current: 60, total: 100 }, id: 'a' },
  ];

  // When
  const progress = progressOf(lines);

  // Then
  assert.deepEqual(progress, { received: 80, size: 400, whole: false });
});

test('counts a layer that has come whole as all of its size, however far Docker last said it was', () => {
  // Given
  const lines: PullLine[] = [
    { status: 'Downloading', progressDetail: { current: 90, total: 100 }, id: 'a' },
    { status: 'Download complete', progressDetail: {}, id: 'a' },
  ];

  // When
  const progress = progressOf(lines);

  // Then
  assert.deepEqual(progress, { received: 100, size: 100, whole: true });
});

test('takes the seconds a layer has been extracting for no bytes of it', () => {
  // Given
  const lines: PullLine[] = [
    { status: 'Downloading', progressDetail: { current: 100, total: 100 }, id: 'a' },
    { status: 'Download complete', progressDetail: {}, id: 'a' },
    { status: 'Extracting', progressDetail: { current: 7, units: 's' }, id: 'a' },
    { status: 'Pull complete', progressDetail: {}, id: 'a' },
  ];

  // When
  const progress = progressOf(lines);

  // Then
  assert.deepEqual(progress, { received: 100, size: 100, whole: true });
});

test('leaves out a layer that was here already', () => {
  // Given
  const lines: PullLine[] = [
    { status: 'Already exists', progressDetail: {}, id: 'a' },
    { status: 'Downloading', progressDetail: { current: 5, total: 50 }, id: 'b' },
  ];

  // When
  const progress = progressOf(lines);

  // Then
  assert.deepEqual(progress, { received: 5, size: 50, whole: false });
});

test('is not whole before Docker has named a layer', () => {
  // Given
  const lines: PullLine[] = [{ status: 'Pulling from floqix/floqix', id: 'latest' }];

  // When
  const progress = progressOf(lines);

  // Then
  assert.deepEqual(progress, { received: 0, size: 0, whole: false });
});
