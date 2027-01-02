// Runs in the main process (see the top of main.ts): what the Performance page
// (PerformanceMonitor.tsx) shows of the app's processes, of each claude it started, of
// the main process itself, of the system and of how the app is set up, as the page asks
// for it, every two seconds while it's open (see PerformanceReading in src/lib/bridge.ts).
// What has passed between the page and the main process is counted in bridge.main.ts,
// and how busy the app and the system are is measured over time, only while the page
// reads it, by BusyMeasures (see src/lib/busy-measures/busyMeasures.main.ts). The events
// that its Events tab lists are those of the app's own event bus and of every host's (see
// BusEventReader).
import os from 'node:os';
import { app } from 'electron';
import { AppEventBus } from '../../lib/appEventBus.main.ts';
import { AppFlags } from '../../lib/app-flags/appFlags.main.ts';
import { Bridge } from '../../lib/bridge/bridge.main.ts';
import { BusyMeasures } from '../../lib/busy-measures/busyMeasures.main.ts';
import { ClaudeCommand } from '../../lib/claude-command/claudeCommand.main.ts';
import { HostClients } from '../../lib/host-clients/hostClients.main.ts';
import { TabClaudeManager } from '../claude-input/lib/tab-claude-manager/tabClaudeManager.main.ts';
import { BusEventReader } from './lib/bus-event-reader/busEventReader.main.ts';

// Command-line switches that cost the app speed, when it was started with them: copying
// the page's console to the terminal (enable-logging), a port that a debugger, or a
// program checking the app, drives it through, the GPU turned off, and flags for V8.
const COSTLY_SWITCHES = ['enable-logging', 'remote-debugging-port', 'inspect', 'disable-gpu', 'disable-gpu-compositing', 'js-flags'];

// The process IDs of the claudes that run on the local machine: those the app runs itself, and
// the chats' ones, which the host server there runs.
function claudes() {
  return [...ClaudeCommand.running(), ...TabClaudeManager.localProcesses()];
}

const busEventReader = new BusEventReader(AppEventBus.store, HostClients.all);

Bridge.handle('performance:traffic', () => Bridge.traffic());

Bridge.handle('performance:read-bus-events', async (_event, request) => {
  const reading = await busEventReader.read(request);
  return reading ? { reading } : {};
});

Bridge.handle('performance:read', async (event) => {
  await BusyMeasures.keepMeasuring(claudes());
  const page = event.sender;
  const memory = process.memoryUsage();
  return {
    at: Date.now(),
    processes: BusyMeasures.processes(),
    claude: await BusyMeasures.claudeProcesses(claudes()),
    page: page.getOSProcessId(),
    main: { delay: BusyMeasures.eventLoopDelay(), heapUsed: memory.heapUsed, heapTotal: memory.heapTotal, rss: memory.rss },
    traffic: Bridge.traffic(),
    system: {
      cpu: BusyMeasures.systemCpu(),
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
      devServer: AppFlags.DEV_SERVER.isGiven(),
      hidden: AppFlags.HIDDEN.isGiven(),
      devTools: page.isDevToolsOpened(),
      hardwareAcceleration: app.isHardwareAccelerationEnabled(),
      gpu: Object.fromEntries(Object.entries(app.getGPUFeatureStatus()).map(([feature, status]) => [feature, String(status)])),
      zoom: page.getZoomFactor(),
      switches: COSTLY_SWITCHES.filter((name) => app.commandLine.hasSwitch(name)),
      uptime: process.uptime(),
    },
  };
});
