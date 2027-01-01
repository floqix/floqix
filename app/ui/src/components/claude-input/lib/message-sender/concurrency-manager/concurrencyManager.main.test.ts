// Tests for which sessions are active (concurrencyManager.main.ts). npm test runs them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { TestProject } from './test-project/testProject.main.ts';

test('without a limit, a session goes on however many run', async (t) => {
  // Given
  const project = new TestProject(t);
  await project.send(1);
  await project.send(2);

  // When
  await project.send(3);

  // Then
  assert.deepEqual(project.now(), { active: [1, 2, 3], line: [] });
});

test('a session goes on while fewer run than the limit', async (t) => {
  // Given
  const project = new TestProject(t, { limit: 2 });
  await project.send(1);

  // When
  await project.send(2);

  // Then
  assert.deepEqual(project.now(), { active: [1, 2], line: [] });
});

test('a session waits its turn while as many run as the limit, with your message still on the bus', async (t) => {
  // Given
  const project = new TestProject(t, { limit: 2 });
  await project.send(1);
  await project.send(2);

  // When
  await project.send(3);

  // Then
  assert.deepEqual({ ...project.now(), handed: project.handed }, { active: [1, 2], line: [3], handed: [1, 2] });
});

test("a session that's done makes room for the next in line, and for no other", async (t) => {
  // Given
  const project = new TestProject(t, { limit: 1 });
  await project.send(2);
  await project.send(3);
  await project.send(1);

  // When
  await project.finish(2);

  // Then
  assert.deepEqual({ ...project.now(), handed: project.handed }, { active: [3], line: [1], handed: [2, 3] });
});

test('a session that waits on you makes room for the next in line', async (t) => {
  // Given
  const project = new TestProject(t, { limit: 1 });
  await project.send(1);
  await project.send(2);

  // When
  await project.askFor(1, 'r1');

  // Then
  assert.deepEqual(project.now(), { active: [2], line: [] });
});

test('a session with work in the background still counts', async (t) => {
  // Given
  const project = new TestProject(t, { limit: 1 });
  await project.send(1);
  await project.endRun(1);

  // When
  await project.send(2);

  // Then
  assert.deepEqual(project.now(), { active: [1], line: [2] });
});

test("a session you've answered waits its turn while as many run as the limit, ahead of those with a message", async (t) => {
  // Given
  const project = new TestProject(t, { limit: 1 });
  await project.send(1);
  await project.askFor(1, 'r1');
  await project.send(2);
  await project.send(3);

  // When
  await project.answer(1, 'r1');

  // Then
  assert.deepEqual(project.now(), { active: [2], line: [1, 3] });
});

test("claude gets your answer once it's the session's turn", async (t) => {
  // Given
  const project = new TestProject(t, { limit: 1 });
  await project.send(1);
  await project.askFor(1, 'r1');
  await project.send(2);
  const answer = await project.answer(1, 'r1');

  // When
  await project.finish(2);

  // Then
  assert.deepEqual({ ...project.now(), given: await answer.given.promise }, { active: [1], line: [], given: true });
});

test('an answer that denies what Claude asked goes at once, even behind another that waits, as Claude stops on it', async (t) => {
  // Given
  const project = new TestProject(t, { limit: 1 });
  for (const tabId of [1, 2]) {
    await project.send(tabId);
    await project.askFor(tabId, 'r1');
  }
  await project.send(3);
  await project.answer(1, 'r1');

  // When
  await project.answer(2, 'r1', 'deny');

  // Then
  assert.deepEqual({ line: project.now().line, handed: project.handed }, { line: [1], handed: [1, 2, 3, 2] });
});

test('an answer goes at once while Claude waits on you for something else too', async (t) => {
  // Given
  const project = new TestProject(t, { limit: 1 });
  await project.send(1);
  await project.askFor(1, 'r1', 'r2');
  await project.send(2);

  // When
  await project.answer(1, 'r1');

  // Then
  assert.deepEqual({ ...project.now(), handed: project.handed }, { active: [2], line: [], handed: [1, 2, 1] });
});

test('an answer that claude no longer waits on leaves the bus, and the session the line', async (t) => {
  // Given
  const project = new TestProject(t, { limit: 1 });
  await project.send(1);
  await project.askFor(1, 'r1');
  await project.send(2);
  const answer = await project.answer(1, 'r1');

  // When
  await project.askFor(1);

  // Then
  assert.deepEqual({ line: project.now().line, given: await answer.given.promise }, { line: [], given: false });
});

test('a session that runs goes straight on to its next message while the project is at its limit, without joining the line', async (t) => {
  // Given
  const project = new TestProject(t, { limit: 1 });
  await project.send(1);
  await project.send(2);
  await project.endRun(1);

  // When
  await project.send(1);

  // Then
  const lines = project.told.map((waits) => waits.map(({ tabId }) => tabId));
  assert.deepEqual({ active: project.now().active, handed: project.handed, lines }, { active: [1], handed: [1, 1], lines: [[2]] });
});

test('a session that runs waits its turn before its next message while the project is past its limit', async (t) => {
  // Given
  const project = new TestProject(t, { limit: 2 });
  await project.send(1);
  await project.send(2);
  await project.changeLimit(1);
  await project.endRun(1);

  // When
  await project.send(1);

  // Then
  assert.deepEqual(project.now(), { active: [2], line: [1] });
});

test('a lower limit stops no session that runs', async (t) => {
  // Given
  const project = new TestProject(t, { limit: 2 });
  await project.send(1);
  await project.send(2);

  // When
  await project.changeLimit(1);

  // Then
  assert.deepEqual(project.now(), { active: [1, 2], line: [] });
});

test('a higher limit lets as many in line go on as it has room for', async (t) => {
  // Given
  const project = new TestProject(t, { limit: 1, sessions: 4 });
  for (const tabId of [1, 2, 3, 4]) await project.send(tabId);

  // When
  await project.changeLimit(3);

  // Then
  assert.deepEqual(project.now(), { active: [1, 2, 3], line: [4] });
});

test('once a project has no limit any more, every session in line goes on', async (t) => {
  // Given
  const project = new TestProject(t, { limit: 1 });
  for (const tabId of [1, 2, 3]) await project.send(tabId);

  // When
  await project.changeLimit();

  // Then
  assert.deepEqual(project.now(), { active: [1, 2, 3], line: [] });
});

test('a session goes on at once when you start it now, past the limit', async (t) => {
  // Given
  const project = new TestProject(t, { limit: 1 });
  for (const tabId of [1, 2, 3]) await project.send(tabId);

  // When
  await project.startNow(3);

  // Then
  assert.deepEqual(project.now(), { active: [1, 3], line: [2] });
});

test('a message you take back leaves the bus, and the session the line', async (t) => {
  // Given
  const project = new TestProject(t, { limit: 1 });
  for (const tabId of [1, 2, 3]) await project.send(tabId);

  // When
  const taken = await project.takeBack(2);
  await project.finish(1);

  // Then
  assert.deepEqual({ ...project.now(), taken, handed: project.handed }, { active: [3], line: [], taken: true, handed: [1, 3] });
});

test("a message Claude has begun on can't be taken back", async (t) => {
  // Given
  const project = new TestProject(t, { limit: 1 });
  await project.send(1);

  // When
  const taken = await project.takeBack(1);

  // Then
  assert.deepEqual({ ...project.now(), taken }, { active: [1], line: [], taken: false });
});

test('a session you delete leaves the line, with what you sent it', async (t) => {
  // Given
  const project = new TestProject(t, { limit: 1 });
  for (const tabId of [1, 2, 3]) await project.send(tabId);
  await project.delete(2);

  // When
  await project.finish(1);

  // Then
  assert.deepEqual({ ...project.now(), handed: project.handed }, { active: [3], line: [], handed: [1, 3] });
});

test('a session that waited as the app closed keeps its place until its chat sends the message again', async (t) => {
  // Given
  const project = new TestProject(t, { limit: 1, waits: [{ tabId: 2, since: 100, answered: false }] });

  // When
  await project.send(1);

  // Then
  assert.deepEqual(project.now(), { active: [], line: [2, 1] });
});

test('a session that waited as the app closed goes on once its chat has sent the message again', async (t) => {
  // Given
  const project = new TestProject(t, { limit: 1, waits: [{ tabId: 2, since: 100, answered: false }] });
  await project.send(1);

  // When
  await project.send(2, 100);

  // Then
  assert.deepEqual(project.now(), { active: [2], line: [1] });
});

test('a session whose chat has nothing to send as the app opens again leaves the line', async (t) => {
  // Given
  const project = new TestProject(t, { limit: 1, waits: [{ tabId: 2, since: 100, answered: false }] });
  await project.send(1);

  // When
  const taken = await project.takeBack(2);

  // Then
  assert.deepEqual({ ...project.now(), taken }, { active: [1], line: [], taken: true });
});

test("the line stands still while the app can't reach the project's host", async (t) => {
  // Given
  const project = new TestProject(t, { limit: 1, hostId: 5 });
  await project.send(1);
  await project.send(2);
  await project.setConnected(false);

  // When
  await project.finish(1);

  // Then
  assert.deepEqual(project.now(), { active: [], line: [2] });
});

test("the next in line goes on once the app reaches the project's host again", async (t) => {
  // Given
  const project = new TestProject(t, { limit: 1, hostId: 5 });
  await project.setConnected(false);
  await project.send(1);
  await project.send(2);

  // When
  await project.setConnected(true);

  // Then
  assert.deepEqual(project.now(), { active: [1], line: [2] });
});

test('a message sent as Claude started a turn by itself goes on once that turn ends', async (t) => {
  // Given
  const project = new TestProject(t);
  await project.startByItself(1);
  await project.send(1);
  const before = [...project.handed];

  // When
  await project.endRun(1);

  // Then
  assert.deepEqual([before, project.handed], [[], [1]]);
});

test('the page is told which sessions wait, since when and with what, each time that changes', async (t) => {
  // Given
  const project = new TestProject(t, { limit: 1 });
  await project.send(1);
  await project.send(2);
  await project.send(3);

  // When
  await project.finish(1);

  // Then
  const [second, third] = [{ tabId: 2, since: 1002, answered: false }, { tabId: 3, since: 1003, answered: false }];
  assert.deepEqual(project.told, [[second], [second, third], [third]]);
});
