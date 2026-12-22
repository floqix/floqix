import type { ChannelTraffic } from '@/lib/interfaces/ChannelTraffic';
import type { FrameScript } from '@/lib/interfaces/FrameScript';
import type { Interaction } from '@/lib/interfaces/Interaction';
import type { PerformanceReading } from '@/lib/interfaces/PerformanceReading';
import type { ProcessReading } from '@/lib/interfaces/ProcessReading';
import type { Render } from '@/lib/interfaces/Render';
import type { SlowFrame } from '@/lib/interfaces/SlowFrame';
import type { Tab } from '@/lib/interfaces/Tab';
import type { Figures } from './interfaces/Figures';
import type { TimeSpan } from './interfaces/TimeSpan';
import { SeededRandom } from './seededRandom';

// A key held up by a slow frame: the frame, and the render of the hidden chat in it.
type HoldUp = { frame: SlowFrame; render: Render };

// The made-up figures every option of the review shows, the same each time it opens:
// twelve minutes in which you typed in one chat, Parse fractions in recipes, in five
// spells, while another, Review pantry for issues, worked in the background twice. Each
// time its reply grew, the page drew its conversation again, hidden as it was, and the
// frames that took held up some of your keys. They're in the shapes the Performance
// page reads (see MonitorReadings), so its own sections can draw them, and they say
// nothing about the app's real code.
export class SampleFigures {
  private static readonly MB = 1_024 ** 2;
  private static readonly GB = 1_024 ** 3;

  // How long the figures cover, from Clear, at 0, to the latest read, in ms.
  private static readonly SPAN_MS = 12 * 60_000;

  // When Clear was pressed, on the wall clock: 2:14 PM.
  private static readonly SINCE = new Date(2026, 11, 21, 14, 14).getTime();

  // How often the main process is read, in ms, and how many readings the page keeps,
  // two minutes' worth (see MonitorReadings.HISTORY).
  private static readonly READ_EVERY_MS = 2_000;
  private static readonly KEPT_READINGS = 60;

  // The computer: how many cores it has.
  private static readonly CORES = 8;

  // The chats: you type in the first, and the second works in the background.
  private static readonly TYPED_IN = 1;
  private static readonly WORKING_TAB = 2;
  private static readonly TABS: Tab[] = [
    { id: 1, title: 'Parse fractions in recipes', projectId: 1 },
    { id: 2, title: 'Review pantry for issues', projectId: 1, working: true },
    { id: 3, title: 'Fork of Parse fractions in recipes', projectId: 1 },
  ];

  // The spells of typing, in seconds from Clear, each with the keys you pressed in it.
  // Each ends with the message you typed being sent.
  private static readonly TYPING = [
    { from: 30, to: 70, keys: 100 },
    { from: 150, to: 200, keys: 140 },
    { from: 300, to: 350, keys: 130 },
    { from: 420, to: 470, keys: 135 },
    { from: 600, to: 650, keys: 135 },
  ];
  private static readonly TYPING_SPANS: TimeSpan[] = SampleFigures.TYPING.map((spell) => ({ from: spell.from * 1_000, to: spell.to * 1_000 }));

  // When the other chat worked, in ms from Clear: through the second spell of typing and
  // the fourth.
  private static readonly WORKING: TimeSpan[] = [
    { from: 130_000, to: 262_000 },
    { from: 405_000, to: 548_000 },
  ];

  // The page's process's ID.
  private static readonly PAGE_PID = 15_004;

  static readonly FIGURES: Figures = SampleFigures.make();

  private static make(): Figures {
    const random = new SeededRandom(20_261_221);
    const keys = SampleFigures.keys(random);
    const heldUp = keys.filter((key) => key.ms >= 50).map((key) => SampleFigures.holdUp(key, random));
    const busyFrames = SampleFigures.WORKING.flatMap((span) =>
      Array.from({ length: 12 }, () => SampleFigures.frame(random.between(span.from, span.to), random.between(54, 170), random)),
    );
    const frames = [...heldUp.map((each) => each.frame), ...busyFrames, ...SampleFigures.quietFrames()].toSorted((a, b) => a.at - b.at);
    const renders = [
      ...SampleFigures.typedRenders(keys, random),
      ...SampleFigures.streamingRenders(random),
      ...heldUp.map((each) => each.render),
      ...busyFrames.map((frame) => ({ id: `conversation:${SampleFigures.WORKING_TAB}`, at: frame.at + 2, ms: frame.ms * random.between(0.18, 0.3) })),
    ].toSorted((a, b) => a.at - b.at);
    const readingsSinceClear = Array.from({ length: SampleFigures.SPAN_MS / SampleFigures.READ_EVERY_MS }, (_, index) =>
      SampleFigures.reading((index + 1) * SampleFigures.READ_EVERY_MS, random),
    );

    return {
      measures: {
        since: 0,
        sinceDate: SampleFigures.SINCE,
        keys: keys.length,
        clicks: 24,
        interactions: [...keys.filter((key) => key.ms >= 16), ...SampleFigures.clicks()].toSorted((a, b) => a.at - b.at),
        frames,
        renders,
        renderTotals: SampleFigures.renderTotals(renders),
        interactionsMeasured: true,
        framesMeasured: true,
        trafficStart: [],
      },
      now: SampleFigures.SPAN_MS,
      since: SampleFigures.SINCE,
      readings: readingsSinceClear.slice(-SampleFigures.KEPT_READINGS),
      readingsSinceClear,
      page: { elements: 18_420, animations: 1, heapUsed: 96 * SampleFigures.MB, heapTotal: 128 * SampleFigures.MB },
      tabs: SampleFigures.TABS,
      typedIn: SampleFigures.TYPED_IN,
      otherChatWorking: SampleFigures.WORKING,
    };
  }

  // Every key you pressed, measured or not, spread through each spell of typing.
  private static keys(random: SeededRandom): Interaction[] {
    return SampleFigures.TYPING.flatMap((spell) => {
      const gap = ((spell.to - spell.from) * 1_000) / spell.keys;
      return Array.from({ length: spell.keys }, (_, index) => spell.from * 1_000 + (index + random.between(0, 0.8)) * gap);
    }).map((at, index) => SampleFigures.key(index + 1, at, random));
  }

  // A key pressed at a time (at), with how long it took to show, in its three parts (see
  // Interaction): while the other chat works, some wait on the frames it fills and take
  // from 50 to 250 ms, most of it waiting; otherwise a few take from 16 to 50 ms, most of
  // it handling and drawing, and the rest less, too quick to be measured.
  private static key(id: number, at: number, random: SeededRandom): Interaction {
    const busy = SampleFigures.within(SampleFigures.WORKING, at);
    const ms = busy ? SampleFigures.busyKeyTime(random) : SampleFigures.quietKeyTime(random);
    const waiting = ms * (ms >= 50 ? random.between(0.5, 0.72) : random.between(0, 0.2));
    const handling = ms * (ms >= 50 ? random.between(0.12, 0.25) : random.between(0.3, 0.5));
    return { id, at, kind: 'key', ms, waiting, handling, drawing: ms - waiting - handling };
  }

  private static busyKeyTime(random: SeededRandom) {
    const draw = random.next();
    if (draw < 0.018) return random.between(204, 248);
    if (draw < 0.08) return random.between(102, 196);
    if (draw < 0.21) return random.between(52, 98);
    if (draw < 0.47) return random.between(17, 48);
    return random.between(5, 15);
  }

  private static quietKeyTime(random: SeededRandom) {
    return random.chance(0.13) ? random.between(17, 46) : random.between(4, 15);
  }

  // The clicks that took 16 ms or more, of the 24 you made: two of them while the other
  // chat worked.
  private static clicks(): Interaction[] {
    return [
      { id: 10_001, at: 72_400, kind: 'click', ms: 22, waiting: 1, handling: 12, drawing: 9 },
      { id: 10_002, at: 205_300, kind: 'click', ms: 58, waiting: 31, handling: 14, drawing: 13 },
      { id: 10_003, at: 352_800, kind: 'click', ms: 19, waiting: 0.4, handling: 11, drawing: 7.6 },
      { id: 10_004, at: 476_100, kind: 'click', ms: 72, waiting: 44, handling: 15, drawing: 13 },
      { id: 10_005, at: 655_200, kind: 'click', ms: 26, waiting: 1, handling: 16, drawing: 9 },
      { id: 10_006, at: 712_000, kind: 'click', ms: 31, waiting: 2, handling: 18, drawing: 11 },
    ];
  }

  // The slow frame under a key that waited 50 ms or more, from a little before you pressed
  // it until after it could start, and the hidden chat's render in it, while the key waited.
  private static holdUp(key: Interaction, random: SeededRandom): HoldUp {
    const start = key.at - random.between(4, 28);
    const frame = SampleFigures.frame(start, Math.max(52, key.at - start + key.waiting + random.between(6, 30)), random);
    const render = { id: `conversation:${SampleFigures.WORKING_TAB}`, at: key.at + random.between(1, key.waiting / 2), ms: frame.ms * random.between(0.18, 0.3) };
    return { frame, render };
  }

  // A frame of ms that started at a time, while the other chat worked (see frameScripts).
  private static frame(at: number, ms: number, random: SeededRandom): SlowFrame {
    const drawing = ms * random.between(0.08, 0.16);
    return { at, ms, blocking: Math.max(0, ms - 50), drawing, scripts: SampleFigures.frameScripts(ms - drawing, random) };
  }

  // What ran in a slow frame's time for code (ms) while the other chat worked: keeping its
  // conversation at its end, which works out layout, React rendering it, and now and then
  // the highlighting of code in its reply.
  private static frameScripts(ms: number, random: SeededRandom): FrameScript[] {
    const followEnd = ms * random.between(0.38, 0.52);
    const react = ms * random.between(0.24, 0.36);
    const scripts = [
      SampleFigures.script('ResizeObserver', 'followEnd', 'followEnd.ts', followEnd, followEnd * random.between(0.26, 0.4)),
      SampleFigures.script('MessagePort.onmessage', 'performWorkUntilDeadline', 'react-dom_client.js', react, react * random.between(0.02, 0.08)),
    ];
    if (random.chance(0.35)) scripts.push(SampleFigures.script('Promise.then', 'highlight', 'codeHighlighter.ts', ms * random.between(0.08, 0.14), 0));
    return scripts;
  }

  // The two slow frames while the other chat wasn't working: as you sent a message.
  private static quietFrames(): SlowFrame[] {
    return [
      { at: 69_900, ms: 64, blocking: 14, drawing: 9, scripts: [SampleFigures.script('DIV#root.onkeydown', 'handleKeyDown', 'TextBox.tsx', 41, 6)] },
      { at: 349_700, ms: 58, blocking: 8, drawing: 7, scripts: [SampleFigures.script('DIV#root.onkeydown', 'handleKeyDown', 'TextBox.tsx', 37, 4)] },
    ];
  }

  private static script(invoker: string, fn: string, file: string, ms: number, forcedLayout: number): FrameScript {
    return { invoker, fn, file, source: `${fn} in ${file}`, ms, forcedLayout };
  }

  // What React rendered of the chat you typed in and of the rest of the page: the text
  // box and the whole chat at each key, the conversation as each reply came, the sidebar
  // now and then, and this page as it was opened at the end.
  private static typedRenders(keys: Interaction[], random: SeededRandom): Render[] {
    const typed = SampleFigures.TYPED_IN;
    return [
      ...keys.flatMap((key) => [
        { id: `text-box:${typed}`, at: key.at + 0.5, ms: random.between(0.3, 1.4) },
        { id: `chat:${typed}`, at: key.at + 0.6, ms: random.between(0.4, 1.9) },
      ]),
      ...SampleFigures.TYPING.flatMap((spell) =>
        Array.from({ length: 12 }, (_, index) => ({ id: `conversation:${typed}`, at: spell.to * 1_000 + 400 + index * 500, ms: random.between(0.9, 6.5) })),
      ),
      ...Array.from({ length: 96 }, (_, index) => ({ id: 'sidebar', at: (index + random.next()) * (SampleFigures.SPAN_MS / 96), ms: random.between(0.5, 4.2) })),
      ...Array.from({ length: 6 }, (_, index) => ({ id: 'performance', at: SampleFigures.SPAN_MS - 11_000 + index * 2_000, ms: random.between(6, 24) })),
    ];
  }

  // The other chat's conversation, drawn again each time its reply grew while it worked,
  // about four times a second, hidden as it was.
  private static streamingRenders(random: SeededRandom): Render[] {
    return SampleFigures.WORKING.flatMap((span) =>
      Array.from({ length: Math.round((span.to - span.from) / 240) }, (_, index) => ({
        id: `conversation:${SampleFigures.WORKING_TAB}`,
        at: span.from + (index + random.next()) * 240,
        ms: random.between(0.8, 3.6),
      })),
    );
  }

  // How many times each part rendered, its time in all and its slowest (see PageMeasures).
  private static renderTotals(renders: Render[]) {
    return new Map<string, { count: number; ms: number; slowest: number }>(
      [...Map.groupBy(renders, (render) => render.id)].map(([id, list]) => [
        id,
        { count: list.length, ms: list.reduce((sum, render) => sum + render.ms, 0), slowest: Math.max(...list.map((render) => render.ms)) },
      ]),
    );
  }

  // The main process's reading at a time since Clear (at): each of the app's processes,
  // busier while you type and far busier while the other chat works, the main process's
  // lateness and memory, the messages so far, the computer, and how the app runs: its page
  // from the dev server, so React times its renders.
  private static reading(at: number, random: SeededRandom): PerformanceReading {
    const { MB, GB, CORES } = SampleFigures;
    const working = SampleFigures.within(SampleFigures.WORKING, at);
    const typing = SampleFigures.within(SampleFigures.TYPING_SPANS, at);
    const processes: ProcessReading[] = [
      { pid: 14_820, type: 'Browser', name: '', cpu: working ? random.between(6, 12) : random.between(1, 3), memory: (172 + random.between(0, 6)) * MB },
      {
        pid: SampleFigures.PAGE_PID,
        type: 'Tab',
        name: '',
        cpu: working ? random.between(55, 95) : typing ? random.between(14, 26) : random.between(2, 6),
        memory: (400 + (30 * at) / SampleFigures.SPAN_MS) * MB,
      },
      { pid: 14_960, type: 'GPU', name: '', cpu: working || typing ? random.between(6, 14) : random.between(1, 3), memory: 236 * MB },
      { pid: 15_112, type: 'Utility', name: 'Network Service', cpu: random.between(0, 0.4), memory: 38 * MB },
    ];
    const appCpu = processes.reduce((sum, process) => sum + process.cpu, 0) / CORES;

    return {
      at: SampleFigures.SINCE + at,
      processes,
      page: SampleFigures.PAGE_PID,
      main: {
        delay: {
          mean: random.between(0.6, 1.4),
          p99: working ? random.between(5, 9) : random.between(2, 4),
          max: working ? random.between(9, 22) : random.between(3, 7),
        },
        heapUsed: random.between(21, 26) * MB,
        heapTotal: 31 * MB,
        rss: 172 * MB,
      },
      traffic: SampleFigures.traffic(at),
      computer: { cpu: appCpu + random.between(12, 22), cores: CORES, model: 'Intel(R) Core(TM) i7-1165G7 @ 2.80GHz', memory: 16 * GB, freeMemory: 5.6 * GB },
      setup: {
        versions: { electron: '45.5.0', chrome: '156.0.8078.109', node: '24.22.3' },
        devServer: true,
        hidden: false,
        devTools: false,
        hardwareAcceleration: true,
        gpu: { gpu_compositing: 'enabled', rasterization: 'enabled' },
        zoom: 1,
        switches: [],
        uptime: 2_480 + at / 1_000,
      },
    };
  }

  // What had passed between the page and the main process by a time since Clear (at):
  // the other chat's claude telling the page what it did, the chats being saved, your
  // messages sent, and this page reading its figures once it was opened, near the end.
  private static traffic(at: number): ChannelTraffic[] {
    const seconds = at / 1_000;
    const sent = SampleFigures.TYPING.filter((spell) => spell.to * 1_000 <= at).length;
    const reads = Math.max(0, Math.floor((at - (SampleFigures.SPAN_MS - 12_000)) / SampleFigures.READ_EVERY_MS));
    return [
      SampleFigures.channel('claude:run-event', 'event', Math.round(34 * SampleFigures.secondsWithin(SampleFigures.WORKING, at) + 18 * sent), 0.21, 0),
      SampleFigures.channel('sessions:save-chat', 'request', Math.floor(seconds / 3.4), 3.1, 4.2),
      SampleFigures.channel('sessions:save-tabs', 'request', Math.floor(seconds / 18), 2.2, 2.9),
      SampleFigures.channel('claude:ask', 'request', sent, 1.4, 2.1),
      SampleFigures.channel('performance:read', 'request', reads, 2.4, 9.5),
      SampleFigures.channel('skills:for-session', 'request', 3, 0.8, 1.1),
      SampleFigures.channel('claude:settings', 'request', 1, 30, 1_300),
      SampleFigures.channel('window:is-maximized', 'request', 1, 0.3, 0.4),
    ];
  }

  // A channel's messages (count), with the main process's time on each, busy and until it
  // answered, in ms.
  private static channel(channel: string, direction: ChannelTraffic['direction'], count: number, busyEach: number, answerEach: number): ChannelTraffic {
    return { channel, direction, count, busyMs: count * busyEach, answerMs: count * answerEach };
  }

  // Whether a time falls in one of the spans.
  private static within(spans: TimeSpan[], at: number) {
    return spans.some((span) => at >= span.from && at < span.to);
  }

  // How many seconds of the spans had passed by a time.
  private static secondsWithin(spans: TimeSpan[], at: number) {
    return spans.reduce((sum, span) => sum + Math.max(0, Math.min(at, span.to) - span.from), 0) / 1_000;
  }
}
