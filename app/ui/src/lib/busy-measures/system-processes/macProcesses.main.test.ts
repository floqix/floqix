// Tests for how the app reads macOS's processes (macProcesses.main.ts). npm test runs
// them; the one that runs ps runs only there.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { MacProcesses } from './macProcesses.main.ts';

test("each of ps's lines reads as a process, its CPU time in seconds and its memory in bytes", () => {
  // Given
  const output = [
    '    1     0   9:47.50  14592 Sat Dec 20 08:01:02 2026',
    '  512     1   0:00.25   2048 Mon Dec 22 07:57:00 2026',
    '  513   512 1:02:03.75   1024 Mon Dec 22 07:58:00 2026',
    '',
  ].join('\n');

  // When
  const processes = MacProcesses.parse(output);

  // Then
  const expected = [
    { pid: 1, parentPid: 0, key: '1:Sat Dec 20 08:01:02 2026', cpuSeconds: 587.5, memory: 14_942_208 },
    { pid: 512, parentPid: 1, key: '512:Mon Dec 22 07:57:00 2026', cpuSeconds: 0.25, memory: 2_097_152 },
    { pid: 513, parentPid: 512, key: '513:Mon Dec 22 07:58:00 2026', cpuSeconds: 3723.75, memory: 1_048_576 },
  ];
  assert.deepEqual(processes, expected);
});

test("a line that doesn't read as a process is left out", () => {
  // Given
  const output = ['  PID  PPID      TIME    RSS STARTED', '  512     1   0:00.25   2048 Mon Dec 22 07:57:00 2026'].join('\n');

  // When
  const processes = MacProcesses.parse(output);

  // Then
  assert.deepEqual(
    processes.map((each) => each.pid),
    [512],
  );
});

test('ps lists this process, under the one that started it', { skip: process.platform !== 'darwin' }, async () => {
  // Given
  const { pid, ppid } = process;

  // When
  const processes = await MacProcesses.list();

  // Then
  const found = processes?.find((each) => each.pid === pid);
  assert.equal(found?.parentPid, ppid);
});
