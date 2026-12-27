// Tests for keeping the record of a claude at work on a host up to date
// (hostClaudeRecorder.main.ts). npm test runs them.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test, type TestContext } from 'node:test';
import { ClaudeCli } from '../../../../../lib/claude-cli/claudeCli.main.ts';
import type { HostClaudeRecord } from '../../interfaces/HostClaudeRecord.main.ts';
import { HostClaudeRecorder } from './hostClaudeRecorder.main.ts';
import { HostClaudeRecords } from '../hostClaudeRecords.main.ts';

// A claude that does nothing, which can outlive the app when outlives says so.
class IdleClaudeCli extends ClaudeCli {
  private readonly outlives: boolean;

  constructor(outlives: boolean) {
    super();
    this.outlives = outlives;
  }

  write() {}

  end() {}

  canOutliveApp() {
    return this.outlives;
  }
}

// What's kept of a claude at work for the tab with the ID 1.
const RECORD: HostClaudeRecord = {
  tabId: 1,
  hostId: 1,
  cwd: '/workspace/app',
  progress: { process: 'floqix-0123abcd-tab1-000001', seq: 7, inputs: 1, unconfirmed: [] },
  session: 'session-1',
  mode: 'default',
  pick: { model: null, effort: null },
  run: undefined,
  held: undefined,
  waiting: [],
  untaken: [],
  asked: [],
  grants: { calls: [], rules: [], folders: [] },
  times: {},
  rateLimitAt: 0,
};

// Records in a folder of the test's own, deleted once it's done, and a clock that moves only
// when the test t moves it.
function setUp(t: TestContext) {
  const folder = fs.mkdtempSync(path.join(os.tmpdir(), 'host-claude-recorder-'));
  t.after(() => fs.rmSync(folder, { recursive: true, force: true }));
  t.mock.timers.enable({ apis: ['setTimeout'] });
  return new HostClaudeRecords(folder);
}

test('a claude at work has its record written a moment after it changes', (t) => {
  // Given
  const records = setUp(t);
  const recorder = new HostClaudeRecorder(1, new IdleClaudeCli(true), () => records, () => RECORD);

  // When
  recorder.recordSoon();
  t.mock.timers.tick(1000);

  // Then
  assert.deepEqual(records.all(), [RECORD]);
});

test('a claude with nothing to do any more has its record forgotten', (t) => {
  // Given
  const records = setUp(t);
  records.keep(RECORD);
  const recorder = new HostClaudeRecorder(1, new IdleClaudeCli(true), () => records, () => undefined);

  // When
  recorder.recordNow();

  // Then
  assert.deepEqual(records.all(), []);
});

test("a claude that has ended leaves the record of the tab's next one alone", (t) => {
  // Given
  const records = setUp(t);
  const recorder = new HostClaudeRecorder(1, new IdleClaudeCli(true), () => records, () => undefined);
  recorder.recordSoon();
  recorder.end();
  records.keep(RECORD);

  // When
  recorder.recordSoon();
  t.mock.timers.tick(1000);
  recorder.end();

  // Then
  assert.deepEqual(records.all(), [RECORD]);
});

test("a claude that can't outlive the app gets no record", (t) => {
  // Given
  const records = setUp(t);
  const recorder = new HostClaudeRecorder(1, new IdleClaudeCli(false), () => records, () => RECORD);

  // When
  recorder.recordNow();

  // Then
  assert.deepEqual(records.all(), []);
});
