// Tests for how the app reads Windows' processes (windowsProcesses.main.ts). npm test runs
// them; the one that asks Windows runs only there.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { WindowsProcesses } from './windowsProcesses.main.ts';

test('a process is under its parent only while its parent started before it, as a later one may have its ID', () => {
  // Given
  const rows: [number, number, number, number, number][] = [
    [4, 0, 50, 0, 0],
    [10, 4, 100, 0, 0],
    [11, 10, 200, 0, 0],
    // Its parent, 30, has ended, and a process started after it has 30's ID.
    [12, 30, 150, 0, 0],
    [30, 4, 300, 0, 0],
    // Its parent has ended.
    [13, 99, 120, 0, 0],
  ];

  // When
  const processes = WindowsProcesses.parse(rows);

  // Then
  assert.deepEqual(
    processes.map((each) => [each.pid, each.parentPid]),
    [
      [4, 0],
      [10, 4],
      [11, 10],
      [12, 0],
      [30, 4],
      [13, 0],
    ],
  );
});

test("a process's CPU time reads in seconds, from Windows' units of 100 ns, and when it started tells it apart", () => {
  // Given
  const rows: [number, number, number, number, number][] = [[10, 4, 1_344_243_673_383, 25_000_000, 4096]];

  // When
  const processes = WindowsProcesses.parse(rows);

  // Then
  assert.deepEqual(processes, [{ pid: 10, parentPid: 0, key: '10:1344243673383', cpuSeconds: 2.5, memory: 4096 }]);
});

test('PowerShell lists this process, under the one that started it', { skip: process.platform !== 'win32', timeout: 60_000 }, async (t) => {
  // Given
  t.after(() => WindowsProcesses.stop());

  // When
  const processes = await WindowsProcesses.list();

  // Then
  const found = processes?.find((each) => each.pid === process.pid);
  assert.equal(found?.parentPid, process.ppid);
});
