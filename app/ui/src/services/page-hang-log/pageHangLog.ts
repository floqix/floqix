// Has the main process log each hang of the page's (see HangLog), so that it can be explained
// afterwards: what PagePerformance measured of it, and what only the app knows, which is what you
// pressed before it, what the panel beside the sidebar showed then and after it, and how much there
// was in the chat. What of this is yours, such as names, messages and the paths of files, stays
// out of it.
//
// One PageHangLog does this for the whole page: renderer.tsx makes it as the page loads, right
// after PagePerformance, and provides it (PageHangLog.Context) to the chats, which say what they
// show (useChat).
import { useContext, useEffect } from 'react';
import type { Sessions } from '@/components/sidebar/services/sessions/sessions';
import type { ChatMessage, Step } from '@/lib/bridge';
import type { HangFrame } from '@/lib/interfaces/HangFrame';
import type { LongAnimationFrame } from '@/lib/interfaces/LongAnimationFrame';
import type { ShownPage } from '@/lib/interfaces/ShownPage';
import { LatestItems } from '@/lib/latestItems';
import { ServiceContext } from '@/lib/serviceContext';
import type { PageHang } from '@/services/page-performance/interfaces/PageHang';
import { PagePerformance } from '@/services/page-performance/pagePerformance';
import type { KeptPress } from './KeptPress';
import { PressedElement } from './pressedElement';
import { PressedKey } from './pressedKey';
import { ShownChats } from './shownChats';

export class PageHangLog {
  // How many presses it keeps, as a hang is known only seconds after the press that it's of, and how
  // many of a hang's frames it logs, and of the runs of code in each, the longest of them.
  private static readonly PRESSES = 1_000;
  private static readonly FRAMES = 10;
  private static readonly SCRIPTS = 10;

  static readonly Context = ServiceContext.create<PageHangLog>();

  private readonly presses = new LatestItems<KeptPress>(PageHangLog.PRESSES);
  private readonly chats = new ShownChats();
  // What the panel shows, once they're read (see follow).
  private sessions?: Sessions;

  // Logs each hang that pagePerformance tells of, and keeps each press until then. It hears of a
  // press before any of the page's components do, while the panel still shows what it did.
  constructor(pagePerformance: PagePerformance) {
    pagePerformance.onHang((hang) => this.log(hang));
    window.addEventListener('pointerdown', (event) => this.keepPress(event), { capture: true });
    window.addEventListener('keydown', (event) => this.keepPress(event, PressedKey.nameOf(event)), { capture: true });
  }

  // Has the log know what the chat of the tab with the ID tabId shows, while the chat is on the
  // page: its conversation's messages, and the steps of the turn under way (turn), left out while
  // Claude isn't working.
  static useChat(tabId: number, messages: ChatMessage[], turn?: Step[]) {
    const log = useContext(PageHangLog.Context);
    if (!log) throw new Error('useChat found no PageHangLog.Context above it (see renderer.tsx).');
    useEffect(() => {
      log.chats.shows(tabId, { messages, turn });
      return () => log.chats.remove(tabId);
    }, [log, tabId, messages, turn]);
  }

  // Has the log know what the panel shows, from the page's sessions.
  follow(sessions: Sessions) {
    this.sessions = sessions;
  }

  private keepPress({ target, timeStamp }: UIEvent, key?: string) {
    if (!(target instanceof Element)) return;
    this.presses.add({ at: timeStamp, key, ...PressedElement.describe(target), shown: this.shownNow() });
  }

  private log({ at, ms, interaction, others, frames }: PageHang) {
    const presses = this.presses.all();
    const pressed = presses.findLast((press) => press.at <= at);
    // By the time a hang is known, you may have opened something else.
    const next = presses.find((press) => press.at > at);
    const report = {
      kind: interaction?.kind ?? 'frame',
      startedAt: Date.now() - (performance.now() - at),
      ms,
      inputDelay: interaction?.inputDelay,
      processingDuration: interaction?.processingDuration,
      presentationDelay: interaction?.presentationDelay,
      others,
      press: pressed && this.pressBefore(at, pressed),
      shown: this.withChatSize(next ? next.shown : this.shownNow()),
      elements: document.getElementsByTagName('*').length,
      frames: PageHangLog.longest(frames, PageHangLog.FRAMES).map((frame) => PageHangLog.frameAfter(at, frame)),
    };
    // The app logs nothing once its main process has gone.
    PagePerformance.mainMonitor()
      ?.logPageHang(report)
      .catch(() => {});
  }

  private pressBefore(hangAt: number, { at, shown, ...press }: KeptPress) {
    return { msBefore: hangAt - at, ...press, shown: this.withChatSize(shown) };
  }

  private static frameAfter(hangAt: number, { at, scripts, ...frame }: LongAnimationFrame): HangFrame {
    return { msAfter: at - hangAt, ...frame, scripts: PageHangLog.longest(scripts, PageHangLog.SCRIPTS) };
  }

  // What the panel shows now, or nothing until the sessions are read.
  private shownNow() {
    const { sessions } = this;
    if (!sessions) return undefined;
    return {
      page: sessions.page.name,
      tabId: sessions.openTabId,
      projectId: sessions.openProjectId,
      taskId: sessions.openTaskId,
      hostId: sessions.openHostId,
    };
  }

  // shown, with how much there is in the session's chat, when that's what it is.
  private withChatSize(shown?: ShownPage) {
    return shown?.tabId === undefined ? shown : { ...shown, chat: this.chats.sizeOf(shown.tabId) };
  }

  // The longest of items, at most as many as most, in the order they're in.
  private static longest<T extends { ms: number }>(items: T[], most: number) {
    const kept = items.toSorted((a, b) => b.ms - a.ms).slice(0, most);
    return items.filter((item) => kept.includes(item));
  }
}
