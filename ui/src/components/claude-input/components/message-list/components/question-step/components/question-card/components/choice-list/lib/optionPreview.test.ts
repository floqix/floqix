// Tests for how an option's preview is shown (optionPreview.ts). npm test runs them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { OptionPreview } from './optionPreview.ts';

test('a preview that is one fenced block of code shows the code without its fence, and any other as it is', () => {
  // Given
  const previews = ['```ts\nconst rows = true;\n```', '+---+\n| 1 |\n+---+'];

  // When
  const shown = previews.map(OptionPreview.textOf);

  // Then
  assert.deepEqual(shown, ['const rows = true;', '+---+\n| 1 |\n+---+']);
});
