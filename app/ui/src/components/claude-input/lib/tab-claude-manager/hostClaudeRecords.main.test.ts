// Tests for the records of the claudes at work on hosts (HostClaudeRecords in
// hostClaudeRecords.main.ts). npm test runs them.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test, type TestContext } from 'node:test';
import { HostClaudeRecords } from './hostClaudeRecords.main.ts';
import type { HostClaudeRecord } from '../interfaces/HostClaudeRecord.main.ts';

// A folder of the test's own, deleted once it's done.
function tempFolder(t: TestContext) {
  const folder = fs.mkdtempSync(path.join(os.tmpdir(), 'host-claudes-'));
  t.after(() => fs.rmSync(folder, { recursive: true, force: true }));
  return folder;
}

// The record of a claude at work for the tab with the ID tabId.
function recordOf(tabId: number): HostClaudeRecord {
  return {
    tabId,
    hostId: 1,
    cwd: '/workspace/app',
    progress: { process: `floqix-0123abcd-tab${tabId}-000001`, seq: 7, inputs: 1, unconfirmed: [] },
    session: 'session-1',
    mode: 'default',
    pick: {},
    run: { id: 'run-1', turnStartedAt: 1000, stopping: false, answers: [], numbered: 0 },
    waiting: [],
    untaken: [],
    asked: [],
    grants: { calls: [], rules: [], folders: [] },
    times: {},
    rateLimitAt: 0,
  };
}

test('has no records before any are kept', (t) => {
  // Given
  const folder = tempFolder(t);

  // When
  const all = new HostClaudeRecords(folder).all();

  // Then
  assert.deepEqual(all, []);
});

test('the app that opens next has the records kept, but for those forgotten', (t) => {
  // Given
  const folder = tempFolder(t);
  const records = new HostClaudeRecords(folder);
  records.keep(recordOf(1));
  records.keep(recordOf(2));
  records.forget(1);

  // When
  const tabIds = new HostClaudeRecords(folder).all().map((record) => record.tabId);

  // Then
  assert.deepEqual(tabIds, [2]);
});

// 1.8.0 takes a pick that leaves out the model or the effort level for another than the one
// claude works with.
test("the file has null for what each pick leaves to Claude Code's settings, as 1.8.0 needs", (t) => {
  // Given
  const folder = tempFolder(t);
  const waiting = [{ id: 'message-1', content: 'Water the tomatoes', wanted: 'auto', pick: { model: 'opus' } }];

  // When
  new HostClaudeRecords(folder).keep({ ...recordOf(1), pick: {}, waiting });

  // Then
  const [inFile] = JSON.parse(fs.readFileSync(path.join(folder, 'host-claudes.json'), 'utf8'));
  const picks = [inFile.pick, inFile.waiting[0].pick];
  assert.deepEqual(picks, [
    { model: null, effort: null },
    { model: 'opus', effort: null },
  ]);
});

test("a claude that 1.12.0 started with the copies in its project counts as having none of the host's", (t) => {
  // Given
  const folder = tempFolder(t);
  const customizations = { customizationsOff: ['skills/pdf'], skillFolders: ['/home/sam/skills/deploy'] };
  const copies = { ids: ['skills/deploy'], at: 1000 };
  fs.writeFileSync(path.join(folder, 'host-claudes.json'), JSON.stringify([{ ...recordOf(1), customizations: { ...customizations, copies } }]));

  // When
  const [record] = new HostClaudeRecords(folder).all();

  // Then
  assert.deepEqual(record.customizations, { ...customizations, copies, versions: {} });
});

test('the app that opens next has each record as it was kept', (t) => {
  // Given
  const folder = tempFolder(t);
  const record = { ...recordOf(1), pick: { effort: 'high' }, waiting: [{ id: 'message-1', content: 'Water the tomatoes', wanted: 'auto', pick: {} }] };
  new HostClaudeRecords(folder).keep(record);

  // When
  const all = new HostClaudeRecords(folder).all();

  // Then
  assert.deepEqual(all, [record]);
});
