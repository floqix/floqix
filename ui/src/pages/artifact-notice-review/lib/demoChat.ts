import { useEffect, useState, useSyncExternalStore } from 'react';
import type { RefObject } from 'react';
import { ChatArtifacts } from '@/components/claude-input/lib/chatArtifacts';
import type { ReportedArtifact, ToolStep } from '@/lib/bridge';
import { DemoStory } from './demoStory';

// What a demo shows: the chat as it happens, played from your message on, or as you'd
// find it once Claude has answered while you were away.
export type DemoMoment = 'watch' | 'later';

// One demo's copy of the made-up chat (see DemoStory) and of its side panel: it plays
// the story, keeps which commits and pull requests have arrived, whether the panel is
// open, and which of them you haven't seen, those that arrived while it was closed.
// Each demo makes its own with DemoChat.useDemoChat(), which draws the demo again as it
// changes.
//
// The panel's list is drawn afresh each time the panel opens, or something is shown in
// it, so that what you haven't seen, or the item you asked for, lights up as it does
// when it arrives (see listKey and litOnDraw).
export class DemoChat {
  // How long after you sent the message the chat seen later says Claude answered.
  private static readonly AWAY_MS = 25 * 60_000;

  private readonly opensItself: boolean;
  private readonly listeners = new Set<() => void>();
  private readonly timers: ReturnType<typeof setTimeout>[] = [];
  private version = 0;
  private played = false;
  private shown: DemoMoment = 'watch';
  private beatsTaken = 0;
  private answered = false;
  private sentAt = Date.now();
  private panelOpen = false;
  private closedByYou = false;
  private seen = 0;
  private draws = 0;
  private lit: string[] = [];

  // A chat whose panel opens by itself as the first commit or pull request arrives,
  // until you close it (opensItself), or one whose panel opens only when you open it.
  constructor(opensItself: boolean) {
    this.opensItself = opensItself;
  }

  readonly subscribe = (listener: () => void) => {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  };

  readonly snapshot = () => this.version;

  // Plays the chat from your message, each step at its time, with the panel closed.
  watch() {
    this.startOver('watch');
    for (const beat of DemoStory.BEATS) this.timers.push(setTimeout(() => this.takeStep(), beat.at));
    this.timers.push(setTimeout(() => this.answer(), DemoStory.REPLY_AT));
    this.changed();
  }

  // Shows the chat as you find it when you come back after Claude has answered: every
  // step taken, and every commit and pull request arrived while you were away, so none
  // seen. A panel that opens by itself opened then, and is still open.
  comeBackLater() {
    this.startOver('later');
    this.sentAt = Date.now() - DemoChat.AWAY_MS;
    this.beatsTaken = DemoStory.BEATS.length;
    this.answered = true;
    if (this.opensItself) {
      this.panelOpen = true;
      this.seen = this.artifacts().length;
    }
    this.changed();
  }

  // Stops the story's clock, as the demo goes.
  stop() {
    for (const timer of this.timers) clearTimeout(timer);
    this.timers.length = 0;
  }

  moment() {
    return this.shown;
  }

  isWorking() {
    return !this.answered;
  }

  // When you sent the message, as a Date.now() time.
  startedAt() {
    return this.sentAt;
  }

  // The steps Claude has taken so far, the newest still running while Claude works,
  // unless it's a report, which returns at once.
  steps(): ToolStep[] {
    const taken = DemoStory.BEATS.slice(0, this.beatsTaken).map((beat) => beat.step);
    const last = taken.at(-1);
    if (!last || this.answered || last.tool === 'mcp__floqix__report_artifact') return taken;
    return [...taken.slice(0, -1), { ...last, status: 'running' }];
  }

  // The commit or pull request the step with id reported, if it reported one.
  reportedBy(id: string): ReportedArtifact | undefined {
    const index = DemoStory.BEATS.findIndex((beat) => beat.step.id === id);
    const artifact = DemoStory.BEATS[index]?.artifact;
    return artifact ? { ...artifact, reportedAt: this.sentAt + DemoStory.BEATS[index].at } : undefined;
  }

  // The commits and pull requests that have arrived, the first first.
  artifacts(): ReportedArtifact[] {
    return DemoStory.BEATS.slice(0, this.beatsTaken).flatMap((beat) => {
      const reported = this.reportedBy(beat.step.id);
      return reported ? [reported] : [];
    });
  }

  // How many of them arrived while the panel was closed, since you last had it open.
  unseen() {
    return this.artifacts().length - this.seen;
  }

  isPanelOpen() {
    return this.panelOpen;
  }

  // Opens the panel, lighting up what you haven't seen, or closes it.
  togglePanel() {
    if (this.panelOpen) {
      this.panelOpen = false;
      this.closedByYou = true;
    } else {
      this.openOn([]);
    }
    this.changed();
  }

  // Opens the panel if it's closed, and lights up artifact in it, with anything else you
  // haven't seen.
  showInPanel(artifact: ReportedArtifact) {
    this.openOn([ChatArtifacts.keyOf(artifact)]);
    this.changed();
  }

  // Changes each time the panel's list is drawn afresh.
  listKey() {
    return this.draws;
  }

  // The keys of what lights up as the list is drawn afresh.
  litOnDraw() {
    return this.lit;
  }

  // A demo's chat, which draws the demo again whenever it changes. It waits at your
  // message until the demo comes into view (see usePlayInView).
  static useDemoChat(opensItself = false) {
    const [chat] = useState(() => new DemoChat(opensItself));
    useSyncExternalStore(chat.subscribe, chat.snapshot);
    useEffect(() => () => chat.stop(), [chat]);
    return chat;
  }

  // Plays chat from your message the first time most of its demo (demo) is in view, so
  // you see it happen however far down the page the demo is, unless you've picked a
  // moment first.
  static usePlayInView(chat: DemoChat, demo: RefObject<HTMLElement | null>) {
    useEffect(() => {
      const element = demo.current;
      if (!element) return;
      const sight = new IntersectionObserver(
        (entries) => {
          if (!entries.some((entry) => entry.isIntersecting)) return;
          sight.disconnect();
          if (!chat.played) chat.watch();
        },
        { threshold: 0.6 },
      );
      sight.observe(element);
      return () => sight.disconnect();
    }, [chat, demo]);
  }

  private startOver(moment: DemoMoment) {
    this.stop();
    this.played = true;
    this.shown = moment;
    this.beatsTaken = 0;
    this.answered = false;
    this.sentAt = Date.now();
    this.panelOpen = false;
    this.closedByYou = false;
    this.seen = 0;
    this.lit = [];
    this.draws += 1;
  }

  // The next step happens. A commit or pull request it reports arrives in the panel:
  // seen at once while the panel is open, and opening it, if it opens by itself and you
  // haven't closed it.
  private takeStep() {
    this.beatsTaken += 1;
    const arrived = this.reportedBy(DemoStory.BEATS[this.beatsTaken - 1].step.id);
    if (arrived && this.panelOpen) this.seen = this.artifacts().length;
    else if (arrived && this.opensItself && !this.closedByYou) this.openOn([ChatArtifacts.keyOf(arrived)]);
    this.changed();
  }

  private answer() {
    this.answered = true;
    this.changed();
  }

  // Opens the panel with its list drawn afresh, lighting up what you haven't seen and the
  // keys asked for (also).
  private openOn(also: string[]) {
    const unseen = this.artifacts()
      .slice(this.seen)
      .map((artifact) => ChatArtifacts.keyOf(artifact));
    this.lit = [...new Set([...unseen, ...also])];
    this.seen = this.artifacts().length;
    this.panelOpen = true;
    this.draws += 1;
  }

  private changed() {
    this.version += 1;
    for (const listener of this.listeners) listener();
  }
}
