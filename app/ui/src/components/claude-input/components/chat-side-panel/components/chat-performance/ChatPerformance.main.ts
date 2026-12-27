// Runs in the main process (see the top of main.ts): a session's CPU and memory usage on
// the local machine, for the side panel's Performance tab (ChatPerformance.tsx beside this
// file), as the tab asks for it through window.performanceMonitor (see
// SessionResourceUsage in src/lib/bridge.ts). It's measured over time, only while
// something reads it, by BusyMeasures (see src/lib/busy-measures/busyMeasures.main.ts).
import os from 'node:os';
import { Bridge } from '../../../../../../lib/bridge/bridge.main.ts';
import { BusyMeasures } from '../../../../../../lib/busy-measures/busyMeasures.main.ts';
import { TabClaudeManager } from '../../../../lib/tab-claude-manager/tabClaudeManager.main.ts';

// A session's usage while it has no claude running.
const NOTHING = { processes: 0, cpu: 0, memory: 0 };

Bridge.handle('performance:read-session', async (_event, tabId) => {
  const pid = TabClaudeManager.of(tabId)?.pid();
  const claudes = pid === undefined ? [] : [pid];
  await BusyMeasures.keepMeasuring(claudes);
  const measured = await BusyMeasures.claudeProcesses(claudes);
  if (!measured) return {};
  return {
    usage: {
      // None is measured when its claude has just ended.
      session: measured[0] ?? NOTHING,
      system: { cpu: BusyMeasures.systemCpu(), memory: os.totalmem(), availableMemory: process.availableMemory() },
    },
  };
});
