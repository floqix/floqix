// Tests for keeping JSON in the page's storage (jsonStorage.ts), each with a MemoryStorage in
// place of localStorage, which Node has none of. npm test runs them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { JsonStorage } from './jsonStorage.ts';
import { MemoryStorage } from './memoryStorage.ts';

test('what is kept is read back', () => {
  // Given
  const storage = new MemoryStorage();
  JsonStorage.write(storage, 'model-pick', { model: 'opus', effort: null });

  // When
  const read = JsonStorage.read(storage, 'model-pick');

  // Then
  assert.deepEqual(read, { model: 'opus', effort: null });
});

test("nothing kept, null, and what isn't JSON are read as undefined", () => {
  // Given
  const storage = new MemoryStorage();
  storage.setItem('null', 'null');
  storage.setItem('half', '{"model":');

  // When
  const read = ['nothing', 'null', 'half'].map((key) => JsonStorage.read(storage, key));

  // Then
  assert.deepEqual(read, [undefined, undefined, undefined]);
});

test('a field left out is kept nowhere, however deep it is', () => {
  // Given
  const storage = new MemoryStorage();

  // When
  JsonStorage.write(storage, 'queue', [{ text: 'Hi', images: [{ path: 'a.png', preview: 'data:' }] }], 'preview');

  // Then
  assert.equal(storage.getItem('queue'), '[{"text":"Hi","images":[{"path":"a.png"}]}]');
});
