// Tests for how the copy of something you've added is in each project (projectCopies.ts), with a
// main process that says what each test has it say. npm test runs them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { CheckedCopy, Host, Project } from '../../../../lib/bridge.ts';
import { CopyStates } from '../../../../lib/copy-state/copyStates.ts';
import type { ProjectCopy } from './interfaces/ProjectCopy.ts';
import { CheckedCopies } from './checkedCopies.ts';
import { ProjectCopies } from './projectCopies.ts';
import { RecordingCopyBridge } from './recordingCopyBridge.ts';

const DEPLOY = 'skills/deploy';
const BUILD_BOX: Host = { id: 7, name: 'build-box', address: 'build-box' };
const SHOP: Project = { id: 1, name: 'shop', path: '/code/shop', open: true };
const RANKING: Project = { id: 2, name: 'ranking', path: '/home/dev/ranking', open: true, hostId: 7 };

// The copies in the shop, on the local machine, where off is turned off, and in ranking, on
// build-box, whose connection is as status says, once the main process has said of each what's given.
async function copiesOf({ shop, ranking, status = 'connected', off }: { shop?: CheckedCopy; ranking?: CheckedCopy; status?: string; off?: string }) {
  const bridge = new RecordingCopyBridge();
  if (shop) bridge.has(SHOP.id, shop);
  if (ranking) bridge.has(RANKING.id, ranking);
  const checked = new CheckedCopies(bridge);
  checked.follow([DEPLOY], [SHOP.id, RANKING.id]);
  await new Promise<void>((resolve) => setImmediate(resolve));
  return new ProjectCopies(checked, { projects: [{ ...SHOP, ...(off && { customizationsOff: [off] }) }, RANKING], hosts: [BUILD_BOX], statusOf: () => status });
}

function states(copies: ProjectCopy[]) {
  return copies.map(({ state }) => state.label);
}

test('there is a copy for each project, with its host and all that was said of it', async () => {
  // Given
  const copies = await copiesOf({ shop: { id: DEPLOY, state: 'failed', syncedAt: 1000, problem: 'The disk is full.' }, ranking: { id: DEPLOY, state: 'synced', syncedAt: 3000 } });

  // When
  const listed = copies.of(DEPLOY);

  // Then
  const expected: ProjectCopy[] = [
    { project: SHOP, host: undefined, state: CopyStates.FAILED, syncedAt: 1000, problem: 'The disk is full.' },
    { project: RANKING, host: BUILD_BOX, state: CopyStates.SYNCED, syncedAt: 3000, problem: undefined },
  ];
  assert.deepEqual(listed, expected);
});

test('a copy that nothing was said of yet is being checked', async () => {
  // Given
  const copies = await copiesOf({ shop: { id: DEPLOY, state: 'synced' } });

  // When
  const listed = states(copies.of(DEPLOY));

  // Then
  assert.deepEqual(listed, ['Synced', 'Checking…']);
});

test("while the app can't reach a host, a copy there is offline, with when it was last synced", async () => {
  // Given
  const copies = await copiesOf({ ranking: { id: DEPLOY, state: 'synced', syncedAt: 3000 }, status: 'offline' });

  // When
  const [, onHost] = copies.of(DEPLOY);

  // Then
  assert.deepEqual([onHost.state, onHost.syncedAt], [CopyStates.OFFLINE, 3000]);
});

test('once the app has reached the host again, a copy there that was offline is being checked', async () => {
  // Given
  const copies = await copiesOf({ ranking: { id: DEPLOY, state: 'offline' }, status: 'connected' });

  // When
  const [, onHost] = copies.of(DEPLOY);

  // Then
  assert.equal(onHost.state, CopyStates.CHECKING);
});

test("what's off in a project has no copy there, whatever was last said of it", async () => {
  // Given
  const synced: CheckedCopy = { id: DEPLOY, state: 'synced', syncedAt: 1000 };
  const copies = await copiesOf({ shop: synced, ranking: synced, off: DEPLOY });

  // When
  const [inShop] = copies.of(DEPLOY);

  // Then
  assert.deepEqual(inShop, { project: { ...SHOP, customizationsOff: [DEPLOY] }, host: undefined, state: CopyStates.OFF });
});

test("what's on in a project again is being checked, when all that was said of it is that it was off", async () => {
  // Given
  const copies = await copiesOf({ shop: { id: DEPLOY, state: 'off' } });

  // When
  const [inShop] = copies.of(DEPLOY);

  // Then
  assert.equal(inShop.state, CopyStates.CHECKING);
});

test('a copy says so while it is being synced, but for one on a host the app has lost', async () => {
  // Given
  const copies = await copiesOf({ status: 'offline' });

  // When
  const resyncing = copies.resync(DEPLOY, [SHOP.id, RANKING.id]);
  const during = states(copies.of(DEPLOY));
  await resyncing;

  // Then
  assert.deepEqual(during, ['Syncing…', 'Offline']);
});

test('a resync resolves with the copies it was for, as they then are', async () => {
  // Given
  const copies = await copiesOf({ shop: { id: DEPLOY, state: 'edited' }, ranking: { id: DEPLOY, state: 'older' } });

  // When
  const resynced = await copies.resync(DEPLOY, [RANKING.id]);

  // Then
  const expected: ProjectCopy[] = [{ project: RANKING, host: BUILD_BOX, state: CopyStates.SYNCED, syncedAt: RecordingCopyBridge.RESYNCED_AT, problem: undefined }];
  assert.deepEqual(resynced, expected);
});

test("what can't be copied says why in every project", async () => {
  // Given
  const copies = await copiesOf({});

  // When
  const listed = copies.uncopiable('Another skill has its name.');

  // Then
  const expected: ProjectCopy[] = [
    { project: SHOP, host: undefined, state: CopyStates.UNCOPIABLE, problem: 'Another skill has its name.' },
    { project: RANKING, host: BUILD_BOX, state: CopyStates.UNCOPIABLE, problem: 'Another skill has its name.' },
  ];
  assert.deepEqual(listed, expected);
});
