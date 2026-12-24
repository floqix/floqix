import type { ProcessReading } from './ProcessReading.ts';
import type { ClaudeProcessReading } from './ClaudeProcessReading.ts';
import type { EventLoopDelay } from './EventLoopDelay.ts';
import type { ChannelTraffic } from './ChannelTraffic.ts';

// What the main process measures for the Performance page, as of a moment (at, a
// Date.now() time):
// - processes: each of the app's processes; page is the ID of the page's own process.
// - claude: each claude the app started, with everything still running under it, or null
//   when that couldn't be measured: on the reading that first finds a claude running, and
//   where the system's processes couldn't be read.
// - main: the main process, which runs Node: how late its event loop ran (delay, null
//   on the first reading, which starts measuring), and its memory in bytes (Node's heap
//   used and allocated, and all it holds, its resident set, rss).
// - traffic: what has passed between the page and the main process (see ChannelTraffic).
// - system: how busy all its cores were since the last reading, in percent, or null on
//   the first; how many cores it has and their model; and its memory, all of it and
//   what's free, in bytes.
// - setup: how the app runs: Electron's, Chromium's and Node's versions; whether
//   its page comes from Vite's dev server (npm run dev), which runs React's slower
//   development build; whether it runs hidden (--hidden), DevTools are open on the page,
//   and the GPU renders the page (hardwareAcceleration, and Chromium's word for each of
//   its GPU features, such as 'enabled' or 'disabled_software'); the page's zoom; the
//   command-line switches that cost speed that it was started with; and how long it has
//   run, in seconds.
export interface PerformanceReading {
  at: number;
  processes: ProcessReading[];
  claude: ClaudeProcessReading[] | null;
  page: number;
  main: { delay: EventLoopDelay | null; heapUsed: number; heapTotal: number; rss: number };
  traffic: ChannelTraffic[];
  system: { cpu: number | null; cores: number; model: string; memory: number; freeMemory: number };
  setup: {
    versions: { electron: string; chrome: string; node: string };
    devServer: boolean;
    hidden: boolean;
    devTools: boolean;
    hardwareAcceleration: boolean;
    gpu: Record<string, string>;
    zoom: number;
    switches: string[];
    uptime: number;
  };
}
