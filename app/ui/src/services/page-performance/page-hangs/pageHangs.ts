import type { LongAnimationFrame } from '../../../lib/interfaces/LongAnimationFrame.ts';
import type { TimedInteraction } from '../interfaces/TimedInteraction.ts';
import type { FoundHang } from './FoundHang.ts';

// Finds the page's hangs in the clicks, keys and long animation frames that the browser
// reports (see PagePerformance): a click or a key that took SLOW_MS or more to show, with the
// long frames it waited for, or a frame that none waited for, but that would have kept one
// waiting as long.
//
// The browser reports a frame and the click that waited for it apart, and a click as several
// events, each once it's over. So it tells of a hang only once it has been over for a second,
// when all of it has come, however long the hang was, and whatever has come since.
export class PageHangs {
  private static readonly SLOW_MS = 200;
  // The browser leaves the first 50ms of each task out of how long a frame kept input waiting
  // (its blocking time), so this is a task of SLOW_MS.
  private static readonly SLOW_BLOCKING_MS = PageHangs.SLOW_MS - 50;

  private static readonly OVER_MS = 1_000;
  // How much longer it waits after that. A timer that came due during a long frame runs before
  // the browser has reported that frame.
  private static readonly REPORT_MS = 100;

  // The browser rounds how long a click or a key took to 8ms, so one can seem to overlap the
  // next frame by that much.
  private static readonly ROUNDING_MS = 8;

  private readonly tell: (hang: FoundHang) => void;
  private readonly now: () => number;
  // What has come that it hasn't told of yet: the slow clicks and keys, by ID, each with its
  // slowest event's time, and the long frames; and whether it's waiting to tell of them.
  private readonly interactions = new Map<number, TimedInteraction>();
  private frames: LongAnimationFrame[] = [];
  private waiting = false;

  // tell gets each hang, in the order they started. A test gives a clock of its own (now).
  constructor(tell: (hang: FoundHang) => void, now = () => performance.now()) {
    this.tell = tell;
    this.now = now;
  }

  // An event of a click or a key (interaction) that the browser has reported.
  addInteraction(interaction: TimedInteraction) {
    if (interaction.ms < PageHangs.SLOW_MS) return;
    const known = this.interactions.get(interaction.id);
    if (known && known.ms >= interaction.ms) return;
    this.interactions.set(interaction.id, interaction);
    this.tellLater();
  }

  // A long frame that the browser has reported.
  addFrame(frame: LongAnimationFrame) {
    this.frames.push(frame);
    this.tellLater();
  }

  // Tells of what has been over for a second by then, and goes on for as long as there's more.
  private tellLater() {
    if (this.waiting) return;
    this.waiting = true;
    setTimeout(() => {
      const overBy = this.now() - PageHangs.OVER_MS;
      setTimeout(() => {
        this.waiting = false;
        this.tellOfAllBefore(this.lastPause(overBy));
        if (this.interactions.size + this.frames.length > 0) this.tellLater();
      }, PageHangs.REPORT_MS);
    }, PageHangs.OVER_MS);
  }

  // The last moment, no later than latest, when all that had started by then was over, so that
  // telling of what came before it leaves no hang in two parts.
  private lastPause(latest: number) {
    const byStart = [...this.interactions.values(), ...this.frames].sort((a, b) => a.at - b.at);
    let pause = -Infinity;
    let end = -Infinity;
    for (const { at, ms } of byStart) {
      if (at >= end && end <= latest) pause = end;
      end = Math.max(end, at + ms);
    }
    return end <= latest ? end : pause;
  }

  private tellOfAllBefore(pause: number) {
    const interactions = [...this.interactions.values()].filter(({ at }) => at < pause);
    const hangs = PageHangs.among(interactions, this.frames.filter(({ at }) => at < pause));
    for (const { id } of interactions) this.interactions.delete(id);
    this.frames = this.frames.filter(({ at }) => at >= pause);
    for (const hang of hangs) this.tell(hang);
  }

  // The hangs that interactions and frames come to. Of several clicks and keys that waited for
  // the same frames, such as keys typed during a hang, the first is the hang's, and the others
  // are only counted.
  private static among(interactions: TimedInteraction[], frames: LongAnimationFrame[]) {
    const hangs: FoundHang[] = [];
    for (const interaction of interactions.toSorted((a, b) => a.at - b.at)) {
      const waitedFor = frames.filter((frame) => PageHangs.overlap(frame, interaction));
      const same = hangs.find((hang) => waitedFor.length > 0 && waitedFor.every((frame) => hang.frames.includes(frame)));
      if (same) same.others += 1;
      else hangs.push({ at: interaction.at, ms: interaction.ms, interaction, frames: waitedFor, others: 0 });
    }
    for (const frame of frames) {
      const waitedFor = hangs.some((hang) => hang.frames.includes(frame));
      if (!waitedFor && frame.blocking >= PageHangs.SLOW_BLOCKING_MS) hangs.push({ at: frame.at, ms: frame.ms, frames: [frame], others: 0 });
    }
    return hangs.sort((a, b) => a.at - b.at);
  }

  // Whether interaction waited for frame.
  private static overlap(frame: LongAnimationFrame, interaction: TimedInteraction) {
    const from = Math.max(frame.at, interaction.at);
    const to = Math.min(frame.at + frame.ms, interaction.at + interaction.ms);
    return to - from > PageHangs.ROUNDING_MS;
  }
}
