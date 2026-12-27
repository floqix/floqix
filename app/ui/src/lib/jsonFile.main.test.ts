import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test, type TestContext } from 'node:test';
import { JsonFile } from './jsonFile.main.ts';

// A folder of the test's own, removed once the test is over.
function testFolder(t: TestContext) {
  const folder = fs.mkdtempSync(path.join(os.tmpdir(), 'floqix-json-file-'));
  t.after(() => fs.rmSync(folder, { recursive: true, force: true }));
  return folder;
}

test('reads back what it wrote', (t) => {
  // Given
  const file = path.join(testFolder(t), 'tabs.json');
  JsonFile.write(file, { tabs: [{ id: 1, title: 'Session 1' }], selectedId: 1 });

  // When
  const read = JsonFile.read(file);

  // Then
  assert.deepEqual(read, { tabs: [{ id: 1, title: 'Session 1' }], selectedId: 1 });
});

test("makes the file's folder when it isn't there", (t) => {
  // Given
  const file = path.join(testFolder(t), 'sessions', 'tabs.json');

  // When
  JsonFile.write(file, { tabs: [] });

  // Then
  assert.ok(fs.existsSync(file));
});

test('leaves nothing beside the file once it has written it', (t) => {
  // Given
  const folder = testFolder(t);

  // When
  JsonFile.write(path.join(folder, 'skills.json'), { skills: [] });

  // Then
  assert.deepEqual(fs.readdirSync(folder), ['skills.json']);
});

test('reads a file that is missing or not JSON as undefined', (t) => {
  // Given
  const folder = testFolder(t);
  fs.writeFileSync(path.join(folder, 'half.json'), '{"tabs": [');
  const files = [path.join(folder, 'missing.json'), path.join(folder, 'half.json')];

  // When
  const read = files.map((file) => JsonFile.read(file));

  // Then
  assert.deepEqual(read, [undefined, undefined]);
});
