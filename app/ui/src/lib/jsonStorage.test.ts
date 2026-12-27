// Tests for keeping JSON in the page's storage (jsonStorage.ts), each with a Map in place of
// localStorage, which Node has none of. npm test runs them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { JsonStorage } from './jsonStorage.ts';

// A storage that keeps what items holds, by key.
function storageOf(items: Map<string, string>) {
  return {
    getItem: (key: string) => items.get(key) ?? null,
    setItem: (key: string, value: string) => void items.set(key, value),
  };
}

test('what is kept is read back', () => {
  // Given
  const storage = storageOf(new Map());
  JsonStorage.write(storage, 'model-pick', { model: 'opus', effort: null });

  // When
  const read = JsonStorage.read(storage, 'model-pick');

  // Then
  assert.deepEqual(read, { model: 'opus', effort: null });
});

test("nothing kept, null, and what isn't JSON are read as undefined", () => {
  // Given
  const storage = storageOf(new Map([['null', 'null'], ['half', '{"model":']]));

  // When
  const read = ['nothing', 'null', 'half'].map((key) => JsonStorage.read(storage, key));

  // Then
  assert.deepEqual(read, [undefined, undefined, undefined]);
});

test('a field left out is kept nowhere, however deep it is', () => {
  // Given
  const items = new Map<string, string>();

  // When
  JsonStorage.write(storageOf(items), 'queue', [{ text: 'Hi', images: [{ path: 'a.png', preview: 'data:' }] }], 'preview');

  // Then
  assert.equal(items.get('queue'), '[{"text":"Hi","images":[{"path":"a.png"}]}]');
});
