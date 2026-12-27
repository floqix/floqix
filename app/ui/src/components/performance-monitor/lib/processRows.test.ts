// Tests for the processes the Performance page lists (processRows.ts). npm test runs them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { ClaudeProcessReading, PerformanceReading, ProcessReading } from '../../../lib/bridge.ts';
import { ProcessRows } from './processRows.ts';

// A reading of the app's own processes (processes) and the claude processes it started
// (claude, left out when they couldn't be read), where the page's process has the ID 7.
function reading(processes: ProcessReading[], claude?: ClaudeProcessReading[]): PerformanceReading {
  return {
    at: 0,
    processes,
    claude,
    page: 7,
    main: { heapUsed: 0, heapTotal: 0, rss: 0 },
    traffic: [],
    system: { cores: 12, model: '', memory: 0, freeMemory: 0 },
    setup: {
      versions: { electron: '', chrome: '', node: '' },
      devServer: false,
      hidden: false,
      devTools: false,
      hardwareAcceleration: true,
      gpu: {},
      zoom: 1,
      switches: [],
      uptime: 0,
    },
  };
}

test("the app's CPU adds up its own processes' and each claude's it started, each already a share of the whole system", () => {
  // Given
  const processes = [
    { pid: 1, type: 'Browser', name: '', cpu: 4.5, memory: 0 },
    { pid: 2, type: 'GPU', name: '', cpu: 2, memory: 0 },
  ];
  const claude = [{ pid: 3, processes: 4, cpu: 1.5, memory: 0 }];

  // When
  const cpu = ProcessRows.appCpu(reading(processes, claude));

  // Then
  assert.equal(cpu, 8);
});

test("where the claude processes couldn't be measured, the app's CPU is its own processes'", () => {
  // Given
  const processes = [
    { pid: 1, type: 'Browser', name: '', cpu: 4.5, memory: 0 },
    { pid: 2, type: 'GPU', name: '', cpu: 2, memory: 0 },
  ];

  // When
  const cpu = ProcessRows.appCpu(reading(processes));

  // Then
  assert.equal(cpu, 6.5);
});

test("the table of processes lists the claude processes after the app's own, the one holding the most memory first, with what runs under each", () => {
  // Given
  const processes = [
    { pid: 7, type: 'Tab', name: '', cpu: 1, memory: 30 },
    { pid: 5, type: 'Browser', name: '', cpu: 2, memory: 10 },
  ];
  const claude = [
    { pid: 40, processes: 1, cpu: 0.5, memory: 20 },
    { pid: 41, processes: 2, cpu: 3, memory: 50 },
    { pid: 42, processes: 6, cpu: 0, memory: 40 },
  ];

  // When
  const rows = ProcessRows.processRows(reading(processes, claude));

  // Then
  const expected = [
    { key: '5', name: 'Main process', detail: 'PID 5', cpu: 2, memory: 10 },
    { key: '7', name: 'Renderer process', detail: 'PID 7', cpu: 1, memory: 30 },
    { key: '41', name: 'claude', detail: 'PID 41, with 1 child process', cpu: 3, memory: 50 },
    { key: '42', name: 'claude', detail: 'PID 42, with 5 child processes', cpu: 0, memory: 40 },
    { key: '40', name: 'claude', detail: 'PID 40', cpu: 0.5, memory: 20 },
  ];
  assert.deepEqual(rows, expected);
});

test('a process is named for what it does in the app', () => {
  // Given
  const process = { pid: 7, type: 'Tab', name: '', cpu: 0, memory: 0 };

  // When
  const names = [
    ProcessRows.processName({ ...process, type: 'Browser' }, 7),
    ProcessRows.processName(process, 7),
    ProcessRows.processName(process, 8),
    ProcessRows.processName({ ...process, type: 'Utility', name: 'Network Service' }, 8),
  ];

  // Then
  assert.deepEqual(names, ['Main process', 'Renderer process', 'Another renderer process', 'Network Service']);
});

test('processes are listed the main process, the page and the GPU first, then by the memory they hold', () => {
  // Given
  const processes = [
    { pid: 1, type: 'Utility', name: 'Network Service', cpu: 0, memory: 10 },
    { pid: 2, type: 'GPU', name: '', cpu: 0, memory: 5 },
    { pid: 3, type: 'Tab', name: '', cpu: 0, memory: 30 },
    { pid: 4, type: 'Tab', name: '', cpu: 0, memory: 20 },
    { pid: 5, type: 'Browser', name: '', cpu: 0, memory: 1 },
  ];

  // When
  const listed = ProcessRows.processesInOrder(processes, 4);

  // Then
  assert.deepEqual(listed.map((process) => process.pid), [5, 4, 2, 3, 1]);
});
