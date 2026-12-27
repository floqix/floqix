// Tests for how the system's CPU and memory are shared out (systemUsage.ts). npm test runs
// them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { SessionResourceUsage } from '../../../../../../../lib/bridge.ts';
import { FigureFormat } from '../../../../../../../lib/figureFormat.ts';
import { SystemUsage } from './systemUsage.ts';

const GB = 1_024 ** 3;

// A reading of a session that uses cpu percent of the CPU and memory bytes, on a system
// with busy percent of its CPU in use, and available of its 32 GB of memory.
function reading({ cpu = 0, memory = 0, busy = 0, available = 32 * GB }: { cpu?: number; memory?: number; busy?: SessionResourceUsage['system']['cpu']; available?: number }): SessionResourceUsage {
  return { session: { processes: 1, cpu, memory }, system: { cpu: busy, memory: 32 * GB, availableMemory: available } };
}

test("the system's memory is shared out between the session, the rest of the system and what's free", () => {
  // Given
  const read = reading({ memory: 3 * GB, available: 12 * GB });

  // When
  const usage = SystemUsage.memory(read);

  // Then
  assert.deepEqual({ ...usage }, { session: 3 * GB, rest: 17 * GB, free: 12 * GB, total: 32 * GB });
});

test("the CPU's three figures add up to 100 as they're written", () => {
  // Given
  // Each rounded on its own, they'd be 55, 9 and 37.
  const read = reading({ cpu: 54.6, busy: 63.4 });

  // When
  const usage = SystemUsage.cpu(read);

  // Then
  assert.deepEqual([usage?.session, usage?.rest, usage?.free].map((share) => FigureFormat.percent(share ?? NaN)), ['55%', '8%', '37%']);
});

test('a session measured as busier than the whole system leaves nothing to the rest of it', () => {
  // Given
  const read = reading({ cpu: 40, busy: 36 });

  // When
  const usage = SystemUsage.cpu(read);

  // Then
  assert.deepEqual({ ...usage }, { session: 40, rest: 0, free: 60, total: 100 });
});

test('a session never uses more than there is', () => {
  // Given
  const read = reading({ cpu: 104, busy: 99 });

  // When
  const usage = SystemUsage.cpu(read);

  // Then
  assert.deepEqual({ ...usage }, { session: 100, rest: 0, free: 0, total: 100 });
});

test("how the CPU is shared out isn't known while how busy the system was isn't", () => {
  // Given
  const read = reading({ cpu: 5, busy: null });

  // When
  const usage = SystemUsage.cpu(read);

  // Then
  assert.equal(usage, undefined);
});
