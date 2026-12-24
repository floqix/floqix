import { MonitorRow } from '@/components/performance-monitor/components/MonitorRow';
import { MonitorSection } from '@/components/performance-monitor/components/MonitorSection';
import { MonitorTones } from '@/components/performance-monitor/lib/monitorTones';
import { PerformanceStats } from '@/components/performance-monitor/lib/performance-stats/performanceStats';
import type { PerformanceReading } from '@/lib/bridge';
import { FigureFormat } from '@/lib/figureFormat';

// What each command-line switch that costs speed does (see COSTLY_SWITCHES in
// PerformanceMonitor.main.ts).
const SWITCHES: Record<string, string> = {
  'enable-logging': "--enable-logging copies the page's console to the terminal.",
  'remote-debugging-port': '--remote-debugging-port lets another program drive the page.',
  inspect: '--inspect lets a debugger into the main process.',
  'disable-gpu': '--disable-gpu draws the page without the GPU.',
  'disable-gpu-compositing': '--disable-gpu-compositing puts the page together without the GPU.',
  'js-flags': '--js-flags changes how V8 runs JavaScript.',
};

// The Setup section of the Performance page: how the app runs, as of the latest reading
// (latest), with what of that costs it speed in orange or red: whether its page comes
// from the dev server, which runs React's slower development build; whether DevTools are
// open; whether the GPU draws the page; the switches it was started with that cost
// speed; whether it runs hidden; the window's size and scale; the computer; the
// versions of what it's built on; and how long it has run.
interface SetupSectionProps {
  latest: PerformanceReading;
}

export function SetupSection({ latest }: SetupSectionProps) {
  const { setup, computer } = latest;
  const software = PerformanceStats.softwareDrawing(setup.gpu, setup.hardwareAcceleration);
  const scale = FigureFormat.percent(100 * window.devicePixelRatio);
  return (
    <MonitorSection title="Setup" description="How the app runs, and what of that costs it speed.">
      <MonitorRow
        label="Page from"
        detail={
          setup.devServer
            ? "React runs its development build, which checks and times every render, so it's slower than the built app, which npm start runs."
            : 'React runs its production build.'
        }
        tone={MonitorTones.pageFrom(setup.devServer)}
      >
        {setup.devServer ? "Vite's dev server" : 'The built app'}
      </MonitorRow>
      <MonitorRow
        label="DevTools"
        detail={setup.devTools ? 'They slow the page while they are open.' : undefined}
        tone={MonitorTones.devTools(setup.devTools)}
      >
        {setup.devTools ? 'Open' : 'Closed'}
      </MonitorRow>
      <MonitorRow
        label="Drawing"
        detail={software ? `Drawn in software: ${software.join(', ')}. Without the GPU, the CPU draws every frame.` : undefined}
        tone={MonitorTones.drawing(software)}
      >
        {software ? 'In software' : 'On the GPU'}
      </MonitorRow>
      {setup.switches.length > 0 && (
        <MonitorRow
          label={
            <>
              Started with <span className="font-mono">{setup.switches.map((name) => `--${name}`).join(' ')}</span>
            </>
          }
          detail={setup.switches.map((name) => SWITCHES[name] ?? `--${name} costs some speed.`).join(' ')}
        />
      )}
      {setup.hidden && (
        <MonitorRow label="Hidden" detail="Started with --hidden, so the page draws offscreen.">
          Yes
        </MonitorRow>
      )}
      <MonitorRow label="Window" detail={setup.zoom !== 1 ? `Zoomed to ${FigureFormat.percent(100 * setup.zoom)}.` : undefined}>
        {window.innerWidth} × {window.innerHeight} at {scale}
      </MonitorRow>
      <MonitorRow label="This computer" detail={computer.model || undefined}>
        {computer.cores} cores, {FigureFormat.bytes(computer.memory)}, {FigureFormat.bytes(computer.freeMemory)} free
      </MonitorRow>
      <MonitorRow label="Versions">
        Electron {setup.versions.electron} · Chromium {setup.versions.chrome.split('.')[0]} · Node {setup.versions.node}
      </MonitorRow>
      <MonitorRow label="Running for">{PerformanceStats.formatSeconds(setup.uptime)}</MonitorRow>
    </MonitorSection>
  );
}
