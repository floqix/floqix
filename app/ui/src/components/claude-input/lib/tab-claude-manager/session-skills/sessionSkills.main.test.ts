// Tests for how the app keeps the skills installed in each session (sessionSkills.main.ts).
// npm test runs them.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test, type TestContext } from 'node:test';
import { SessionSkills } from './sessionSkills.main.ts';

// The skills installed in the sessions of two tabs, with the IDs 1 and 2, which both have the skill
// in the folder pdf, kept in the folder root, which is deleted after the test.
function twoSessions(t: TestContext) {
  const folder = fs.mkdtempSync(path.join(os.tmpdir(), 'session skills '));
  t.after(() => fs.rmSync(folder, { recursive: true, force: true }));
  const pdf = path.join(folder, 'library', 'pdf');
  fs.mkdirSync(pdf, { recursive: true });
  fs.writeFileSync(path.join(pdf, 'SKILL.md'), '---\nname: pdf\ndescription: A skill for the tests.\n---\n\nSay hi.\n');
  const root = path.join(folder, 'chat-skills');
  const skills = new SessionSkills(root);
  for (const tabId of [1, 2]) skills.of(tabId).sync([pdf]);
  return { skills, pdf, root };
}

test("each session's skills are linked into a folder of its own, named for its tab's ID", (t) => {
  // Given
  const { skills, root } = twoSessions(t);

  // When
  const folders = [1, 2].map((tabId) => skills.of(tabId).path);

  // Then
  assert.deepEqual(folders, [path.join(root, '1'), path.join(root, '2')]);
});

test('a session saved with the same skills as before changes nothing', (t) => {
  // Given
  const { skills, pdf } = twoSessions(t);

  // When
  const changed = skills.of(1).sync([pdf]);

  // Then
  assert.equal(changed, false);
});

test("deleting a session's folder leaves the other sessions' as they were", (t) => {
  // Given
  const { skills, root } = twoSessions(t);

  // When
  skills.forget(1);

  // Then
  assert.deepEqual(fs.readdirSync(root), ['2']);
});

test("a session's folder that was deleted has its skills linked again", (t) => {
  // Given
  const { skills, pdf } = twoSessions(t);
  skills.forget(1);

  // When
  const changed = skills.of(1).sync([pdf]);

  // Then
  assert.equal(changed, true);
});

test("a task's page reads its skills with a folder that has none linked into it", (t) => {
  // Given
  const { skills } = twoSessions(t);

  // When
  const linked = skills.ofTask().linked();

  // Then
  assert.deepEqual(linked, []);
});
