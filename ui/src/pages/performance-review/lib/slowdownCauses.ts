import { PerformanceStats } from '@/components/performance-monitor/performanceStats';
import { AppUsage } from './appUsage';
import type { Figures } from './interfaces/Figures';
import type { Finding } from './interfaces/Finding';
import { PerformanceRatings } from './performanceRatings';

// What option B finds about what slows the app, worked out from the page's figures, the
// worst first, then what's fine. Each rule looks for one cause the figures can show: keys
// held up while another chat drew itself, code that took much of the slow frames' time,
// how the app runs, the main process, the app's CPU, the page's size and clicks.
export class SlowdownCauses {
  // How many elements make style and layout slow (see PageSection).
  private static readonly MANY_ELEMENTS = 50_000;

  // The share of the slow frames' time, in percent, from which the code that ran
  // longest in them is worth a look.
  private static readonly CODE_SHARE = 25;

  static of(figures: Figures): Finding[] {
    return [
      SlowdownCauses.otherChat(figures),
      SlowdownCauses.slowCode(figures),
      ...SlowdownCauses.setup(figures),
      SlowdownCauses.mainProcess(figures),
      SlowdownCauses.resources(figures),
      SlowdownCauses.pageSize(figures),
      SlowdownCauses.clicks(figures),
    ]
      .filter((finding) => finding !== undefined)
      .toSorted((a, b) => PerformanceRatings.compare(a.rating, b.rating));
  }

  // Keys that waited while a chat you weren't in drew itself again: the slow keys with a
  // render of another chat's part while they waited, and that chat's renders in all.
  private static otherChat({ measures, tabs, typedIn }: Figures): Finding | undefined {
    const [look] = PerformanceRatings.TYPING;
    const isOtherChat = (id: string) => {
      const [, tab] = id.split(':');
      return tab !== undefined && Number(tab) !== typedIn;
    };
    const slowKeys = measures.interactions.filter((each) => each.kind === 'key' && each.ms >= look);
    const heldUp = slowKeys.filter((key) =>
      PerformanceStats.rendersBetween(measures.renders, key.at, key.at + key.ms).some((part) => isOtherChat(part.id)),
    );
    const busiest = [...measures.renderTotals].filter(([id]) => isOtherChat(id)).toSorted((a, b) => b[1].ms - a[1].ms)[0];
    if (heldUp.length === 0 || !busiest) return undefined;

    const [id, total] = busiest;
    const chat = tabs.find((tab) => String(tab.id) === id.split(':')[1])?.title ?? 'another chat';
    const waiting = heldUp.reduce((sum, key) => sum + key.waiting, 0) / heldUp.length;
    const p95 = PerformanceStats.keySummary(measures.keys, measures.interactions).p95 ?? 0;
    const which =
      heldUp.length === slowKeys.length
        ? `All ${PerformanceStats.formatCount(slowKeys.length)} of your keys`
        : `${PerformanceStats.formatCount(heldUp.length)} of your ${PerformanceStats.formatCount(slowKeys.length)} keys`;
    return {
      rating: PerformanceRatings.rate(p95, PerformanceRatings.TYPING),
      title: 'Your keys wait while another chat works',
      evidence: `${which} that took ${look} ms or more came while ${chat} was working in the background. Each time its reply grew, the page drew its conversation again, hidden as it was: ${PerformanceStats.formatCount(total.count)} times, ${PerformanceStats.formatMs(total.ms)} in all.`,
      cost: `${PerformanceStats.formatMs(waiting)} waiting per slow key`,
      advice: "A hidden chat needn't draw its conversation until you open it, or could draw it less often while it works.",
      details: ['typing', 'renders'],
    };
  }

  // The code that ran longest in the frames over 50 ms, worth a look when it took a
  // large share of their time.
  private static slowCode({ measures }: Figures): Finding | undefined {
    const [top] = PerformanceStats.topScripts(measures.frames);
    if (!top) return undefined;
    const share = (100 * top.ms) / measures.frames.reduce((sum, frame) => sum + frame.ms, 0);
    if (share < SlowdownCauses.CODE_SHARE) {
      return {
        rating: 'fine',
        title: 'No one piece of code holds up the page',
        evidence: `The code that ran longest in frames over 50 ms, ${top.fn}, took ${PerformanceStats.formatPercent(share)} of their time.`,
        details: ['frames'],
      };
    }
    const layout = top.forcedLayout >= 1 ? `, and ${PerformanceStats.formatMs(top.forcedLayout)} of that went on working out layout it forced` : '';
    return {
      rating: 'look',
      title: `${top.fn} holds up the page`,
      evidence: `It ran for ${PerformanceStats.formatMs(top.ms)} in ${PerformanceStats.formatCount(top.frames)} of the ${PerformanceStats.formatCount(measures.frames.length)} frames over 50 ms, called by ${top.invoker}${layout}.`,
      cost: `${PerformanceStats.formatPercent(share)} of the slow frames' time`,
      advice: "Reading an element's size just after changing the page makes the browser work out its layout there and then. Reading it first, or in the next frame, saves that.",
      details: ['frames'],
    };
  }

  // What of how the app runs costs it speed (see SetupSection), or that none of it does.
  private static setup({ readings }: Figures): Finding[] {
    const setup = readings.at(-1)?.setup;
    if (!setup) return [];
    const software = PerformanceStats.softwareDrawing(setup.gpu, setup.hardwareAcceleration);
    const found: Finding[] = [];
    if (software) {
      found.push({
        rating: 'problem',
        title: 'The page is drawn without the GPU',
        evidence: `Drawn in software: ${software.join(', ')}. The CPU draws every frame.`,
        advice: 'Turn hardware acceleration back on, or start the app without --disable-gpu.',
        details: ['setup'],
      });
    }
    if (setup.devServer) {
      found.push({
        rating: 'look',
        title: 'It runs from the dev server',
        evidence: "Started with npm run dev, the page runs React's development build, which checks and times every render, so keys and frames take longer here than in the built app.",
        advice: 'Start it with npm start to measure what others see, and keep npm run dev for React renders, which only it times.',
        details: ['setup'],
      });
    }
    if (setup.devTools) {
      found.push({ rating: 'look', title: 'DevTools are open', evidence: 'They slow the page while they are open.', advice: 'Close them while you measure.', details: ['setup'] });
    }
    return found.length ? found : [{ rating: 'fine', title: 'The app runs as it should', evidence: 'Built, without DevTools, and drawn on the GPU.', details: ['setup'] }];
  }

  // How late the main process runs its work, at the latest reading.
  private static mainProcess({ readings }: Figures): Finding {
    const delay = readings.at(-1)?.main.delay;
    const p99 = delay?.p99 ?? 0;
    const rating = PerformanceRatings.rate(p99, PerformanceRatings.MAIN_PROCESS);
    return {
      rating,
      title: rating === 'fine' ? 'The main process answers in time' : 'The main process runs late',
      evidence: `Over the last 2 s, it ran its work up to ${PerformanceStats.formatMs(p99)} late, for all but the slowest 1%, and ${PerformanceStats.formatMs(delay?.max ?? 0)} at worst.`,
      advice: rating === 'fine' ? undefined : 'Its messages, under the figures, show which channel keeps it busy.',
      details: ['main'],
    };
  }

  // The app's share of the computer's CPU over the readings the page keeps.
  private static resources({ readings }: Figures): Finding {
    const cpu = AppUsage.averageCpu(readings);
    const rating = PerformanceRatings.rate(cpu, PerformanceRatings.CPU);
    return {
      rating,
      title: rating === 'fine' ? `The app takes ${PerformanceStats.formatPercent(cpu)} of the CPU` : 'The app keeps the CPU busy',
      evidence: `On average over the last 2 min, with ${PerformanceStats.formatBytes(AppUsage.memoryNow(readings))} of memory in its processes now.`,
      details: ['cpu', 'processes'],
    };
  }

  // How many elements the page has, every chat's included.
  private static pageSize({ page }: Figures): Finding {
    const many = SlowdownCauses.MANY_ELEMENTS;
    const elements = PerformanceStats.formatCount(page.elements);
    if (page.elements >= many) {
      return {
        rating: 'look',
        title: 'The page is large',
        evidence: `It has ${elements} elements, every chat's included, and the more there are, the longer style and layout take.`,
        advice: 'Close the chats you no longer need.',
        details: ['page'],
      };
    }
    return {
      rating: 'fine',
      title: `The page has ${elements} elements`,
      evidence: `Under the ${PerformanceStats.formatCount(many)} that make style and layout slow, every chat's included.`,
      details: ['page'],
    };
  }

  // How long clicks took to show.
  private static clicks({ measures }: Figures): Finding | undefined {
    if (measures.clicks === 0) return undefined;
    const [look, problem] = PerformanceRatings.TYPING;
    const slow = measures.interactions.filter((each) => each.kind === 'click' && each.ms >= look);
    const slowest = Math.max(0, ...slow.map((each) => each.ms));
    const slowestText = slow.length ? `, the slowest ${PerformanceStats.formatMs(slowest)}` : '';
    return {
      rating: slowest >= problem ? 'look' : 'fine',
      title: slowest >= problem ? 'Some clicks are slow to show' : 'Clicks show in time',
      evidence: `${PerformanceStats.formatCount(slow.length)} of your ${PerformanceStats.formatCount(measures.clicks)} clicks took ${look} ms or more to show${slowestText}.`,
      details: ['typing'],
    };
  }
}
