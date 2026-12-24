// Runs in the main process (see the top of main.ts): what the Performance page
// (PerformanceMonitor.tsx) shows of the app's processes, of each claude it started, of
// the main process itself, of the computer and of how the app is set up, as the page asks
// for it, every two seconds while it's open (see PerformanceReading in src/lib/bridge.ts).
// What has passed between the page and the main process is counted in bridge.main.ts,
// and how busy the app and the computer are is measured over time, only while the page
// reads it, by BusyMeasures (see src/lib/busy-measures/busyMeasures.main.ts).
import os from 'node:os';
import { app } from 'electron';
import { Bridge } from '../../lib/bridge/bridge.main.ts';
import { BusyMeasures } from '../../lib/busy-measures/busyMeasures.main.ts';
import { ClaudeCommand } from '../claude-input/claudeCommand.main.ts';

// Command-line switches that cost the app speed, when it was started with them: copying
// the page's console to the terminal (enable-logging), a port that a debugger, or a
// program checking the app, drives it through, the GPU turned off, and flags for V8.
const COSTLY_SWITCHES = ['enable-logging', 'remote-debugging-port', 'inspect', 'disable-gpu', 'disable-gpu-compositing', 'js-flags'];

Bridge.handle('performance:traffic', () => Bridge.traffic());

Bridge.handle('performance:read', async (event) => {
  await BusyMeasures.keepMeasuring(ClaudeCommand.running());
  const page = event.sender;
  const memory = process.memoryUsage();
  return {
    at: Date.now(),
    processes: BusyMeasures.processes(),
    claude: await BusyMeasures.claudeProcesses(ClaudeCommand.running()),
    page: page.getOSProcessId(),
    main: { delay: BusyMeasures.eventLoopDelay(), heapUsed: memory.heapUsed, heapTotal: memory.heapTotal, rss: memory.rss },
    traffic: Bridge.traffic(),
    computer: {
      cpu: BusyMeasures.computerCpu(),
      cores: os.availableParallelism(),
      model: os.cpus()[0]?.model.trim() ?? '',
      memory: os.totalmem(),
      freeMemory: os.freemem(),
    },
    setup: {
      versions: {
        electron: process.versions.electron,
        chrome: process.versions.chrome,
        node: process.versions.node,
      },
      devServer: app.commandLine.hasSwitch('dev-server'),
      hidden: app.commandLine.hasSwitch('hidden'),
      devTools: page.isDevToolsOpened(),
      hardwareAcceleration: app.isHardwareAccelerationEnabled(),
      gpu: Object.fromEntries(Object.entries(app.getGPUFeatureStatus()).map(([feature, status]) => [feature, String(status)])),
      zoom: page.getZoomFactor(),
      switches: COSTLY_SWITCHES.filter((name) => app.commandLine.hasSwitch(name)),
      uptime: process.uptime(),
    },
  };
});
