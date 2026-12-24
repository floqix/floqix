// Tests for the tree of the computer's processes (processTree.main.ts). npm test runs
// them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { SystemProcess } from '../SystemProcess.main.ts';
import { ProcessTree } from './processTree.main.ts';

// A process with the ID pid, started by the one with the ID parentPid.
function listed(pid: number, parentPid: number): SystemProcess {
  return { pid, parentPid, key: `${pid}:0`, cpuSeconds: 0, memory: 0 };
}

test('what runs under a process is what it started, and what they started, its own first', () => {
  // Given
  const tree = new ProcessTree([listed(1, 0), listed(10, 1), listed(11, 10), listed(12, 11), listed(13, 10), listed(20, 1), listed(30, 0)]);

  // When
  const under = tree.under(10);

  // Then
  assert.deepEqual(
    under.map((each) => each.pid),
    [10, 11, 13, 12],
  );
});

test("a process that isn't running has nothing under it", () => {
  // Given
  const tree = new ProcessTree([listed(11, 10)]);

  // When
  const under = tree.under(10);

  // Then
  assert.deepEqual(under, []);
});

test('each process is found once, even where the parents named loop back', () => {
  // Given
  const tree = new ProcessTree([listed(10, 11), listed(11, 10), listed(12, 12)]);

  // When
  const under = tree.under(10);

  // Then
  assert.deepEqual(
    under.map((each) => each.pid),
    [10, 11],
  );
});
