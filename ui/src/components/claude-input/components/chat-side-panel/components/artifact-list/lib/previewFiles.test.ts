// Tests for how the side panel names a preview's file (previewFiles.ts). npm test runs
// them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { PreviewFiles } from './previewFiles.ts';

test("a file in the chat's folder is named from it, as Linux, macOS or Windows writes its path", () => {
  // Given
  const files = [
    ['/home/me/project/mockups/pricing.html', '/home/me/project'],
    ['/home/me/project/mockups/pricing.html', '/home/me/project/'],
    ['C:\\Users\\me\\project\\mockups\\pricing.html', 'C:\\Users\\me\\project'],
  ] as const;

  // When
  const named = files.map(([file, folder]) => PreviewFiles.fromFolder(file, folder));

  // Then
  assert.deepEqual(named, ['mockups/pricing.html', 'mockups/pricing.html', 'mockups\\pricing.html']);
});

test("a file outside the chat's folder, or in a chat in no project, is named by its absolute path", () => {
  // Given
  const files = [
    ['/home/me/project-two/pricing.html', '/home/me/project'],
    ['/tmp/pricing.html', '/home/me/project'],
    ['/home/me/project/pricing.html', undefined],
  ] as const;

  // When
  const named = files.map(([file, folder]) => PreviewFiles.fromFolder(file, folder));

  // Then
  assert.deepEqual(named, ['/home/me/project-two/pricing.html', '/tmp/pricing.html', '/home/me/project/pricing.html']);
});

test("a file's name is the last part of its path, as Linux, macOS or Windows writes it", () => {
  // Given
  const files = ['/home/me/project/mockups/pricing.html', 'C:\\Users\\me\\project\\checkout.htm'];

  // When
  const names = files.map((file) => PreviewFiles.nameOf(file));

  // Then
  assert.deepEqual(names, ['pricing.html', 'checkout.htm']);
});
