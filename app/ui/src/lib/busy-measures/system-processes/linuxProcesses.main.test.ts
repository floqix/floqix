// Tests for how the app reads Linux's processes (linuxProcesses.main.ts). npm test runs
// them; the one that reads /proc runs only there.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { LinuxProcesses } from './linuxProcesses.main.ts';

// A process's stat file, as Linux writes it, with its name in brackets, which may hold
// spaces and brackets, then its fields: its parent's ID 4200, 250 ticks of CPU time in
// user mode and 50 in system mode, and started at tick 987654.
const STAT = '4242 (a (odd) name) S 4200 4242 4200 34816 4242 4194304 1500 0 0 0 250 50 0 0 20 0 1 0 987654 10000000 2500 18446744073709551615 1 1 0 0 0 0 0 0 0 0 0 0 17 3 0 0 0 0 0';

test("a process's stat and status files read as the process, whatever its name holds", () => {
  // Given
  const status = 'Name:\ta (odd) name\nState:\tS (sleeping)\nVmRSS:\t   10240 kB\nThreads:\t1\n';

  // When
  const listed = LinuxProcesses.parse(STAT, status);

  // Then
  assert.deepEqual(listed, { pid: 4242, parentPid: 4200, key: '4242:987654', cpuSeconds: 3, memory: 10_485_760 });
});

test('a kernel thread, whose status says no resident set, holds no memory', () => {
  // Given
  const status = 'Name:\tkworker/0:1\nState:\tI (idle)\nThreads:\t1\n';

  // When
  const listed = LinuxProcesses.parse(STAT, status);

  // Then
  assert.equal(listed.memory, 0);
});

test('/proc lists this process, under the one that started it', { skip: process.platform !== 'linux' }, async () => {
  // Given
  const { pid, ppid } = process;

  // When
  const processes = await LinuxProcesses.list();

  // Then
  const found = processes?.find((each) => each.pid === pid);
  assert.equal(found?.parentPid, ppid);
});
