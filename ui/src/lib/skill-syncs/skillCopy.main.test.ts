import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test, type TestContext } from 'node:test';
import { SkillCopy } from './skillCopy.main.ts';

// A skill's folder on the local machine for the test t, with files, each its path and
// what's in it, beside its SKILL.md.
function skill(t: TestContext, files: Record<string, string> = {}) {
  const parent = fs.mkdtempSync(path.join(os.tmpdir(), 'floqix-skill-copy-'));
  t.after(() => fs.rmSync(parent, { recursive: true, force: true }));
  const folder = path.join(parent, 'write-tests');
  for (const [file, text] of Object.entries({ 'SKILL.md': '# Write tests\n', ...files })) {
    fs.mkdirSync(path.dirname(path.join(folder, file)), { recursive: true });
    fs.writeFileSync(path.join(folder, file), text);
  }
  return folder;
}

test("a skill is copied with the files in its folders, but not git's own", async (t) => {
  // Given
  const folder = skill(t, { 'scripts/run.sh': '#!/bin/sh\n', '.git/HEAD': 'ref' });

  // When
  const copy = await SkillCopy.read(folder);

  // Then
  const expected = [
    { path: 'SKILL.md', data: Buffer.from('# Write tests\n').toString('base64'), executable: false },
    { path: 'scripts/run.sh', data: Buffer.from('#!/bin/sh\n').toString('base64'), executable: true },
  ];
  assert.deepEqual(copy.files.toSorted((a, b) => (a.path < b.path ? -1 : 1)), expected);
});

test("a skill with a link that leads out of its folder can't be copied", { skip: process.platform === 'win32' && 'links need rights on Windows' }, async (t) => {
  // Given
  const folder = skill(t);
  fs.writeFileSync(path.join(folder, '..', 'secret.txt'), 'secret');
  fs.symlinkSync(path.join('..', 'secret.txt'), path.join(folder, 'notes.txt'));

  // When
  const reading = SkillCopy.read(folder);

  // Then
  await assert.rejects(reading, /notes\.txt is a link that can't be copied/);
});

test("a skill whose folder is gone can't be copied", async (t) => {
  // Given
  const folder = skill(t);
  fs.rmSync(folder, { recursive: true });

  // When
  const reading = SkillCopy.read(folder);

  // Then
  await assert.rejects(reading, /isn't on your local machine anymore/);
});

test("a skill of more than 20 MB can't be copied", async (t) => {
  // Given
  const folder = skill(t);
  fs.writeFileSync(path.join(folder, 'model.bin'), Buffer.alloc(20 * 1024 * 1024));

  // When
  const reading = SkillCopy.read(folder);

  // Then
  await assert.rejects(reading, /more than 20 MB/);
});
