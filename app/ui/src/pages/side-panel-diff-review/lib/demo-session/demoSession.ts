import type { Answer } from '../../../permission-diff-review/lib/interfaces/PromptedChatProps.ts';
import type { DiffPlace } from '../diff-places/diffPlace.ts';
import type { DemoCommit } from '../interfaces/DemoCommit.ts';
import type { DemoState } from '../interfaces/DemoState.ts';
import type { PanelState, SidePanelTab } from '../interfaces/PanelState.ts';
import type { PanelStart } from '../interfaces/StagePick.ts';
import type { PanelWidths } from '../panelWidths.ts';
import { DemoRun } from './demoRun.ts';

// The session a demo shows: what Claude has done, and what's in its side panel, which an option
// (place) has its own way with. Each thing that happens in it, such as your opening the diff,
// hands back the session as it is next.
export class DemoSession {
  private static readonly MINUTE = 60_000;

  readonly now: DemoState;
  private readonly place: DiffPlace;

  private constructor(place: DiffPlace, now: DemoState) {
    this.place = place;
    this.now = now;
  }

  // The session as Claude asks about its first change, with the side panel at start.
  static start(place: DiffPlace, start: PanelStart, widths: PanelWidths) {
    const beside: PanelState = {
      open: start !== 'closed',
      tab: start === 'performance' ? 'performance' : 'artifacts',
      previewing: start === 'preview',
      diff: false,
      news: false,
    };
    const commits = [
      { sha: '5b9f1c2', title: "Keep the photo's shape on a recipe card", at: Date.now() - 24 * DemoSession.MINUTE, arrived: false },
      { sha: 'a7730de', title: 'Say cookingMinutes rather than minutes', at: Date.now() - 41 * DemoSession.MINUTE, arrived: false },
    ];
    return new DemoSession(place, { run: DemoRun.start(), widths, beside, inPlace: DemoSession.shut(beside), commits });
  }

  // What the side panel shows, in the window as it is.
  panel() {
    return this.now.widths.covers() ? this.now.inPlace : this.now.beside;
  }

  layout() {
    return this.place.layout(this.panel(), this.now.widths);
  }

  showsDiff() {
    return this.place.showsDiff(this.panel());
  }

  // Whether Artifacts is in view, rather than another tab or the diff.
  showsArtifacts() {
    return this.hasInView(this.panel());
  }

  // What's at the right of the chat, by name, so that its width slides as this changes, and only
  // then.
  showing() {
    const { open, tab, previewing } = this.panel();
    return [open ? tab : 'nothing', previewing ? 'preview' : 'list', this.showsDiff() ? 'diff' : 'no diff'].join(', ');
  }

  diffOpened() {
    return this.withPanel(this.place.opened(this.panel()));
  }

  diffClosed() {
    return this.withPanel(this.place.closed(this.panel()));
  }

  tabPicked(tab: SidePanelTab) {
    return this.withPanel(this.place.tabPicked(this.panel(), tab));
  }

  sidePanelToggled() {
    return this.withPanel(this.place.toggled(this.panel(), this.now.widths));
  }

  // The preview opened in Artifacts, or gone back from.
  previewToggled() {
    return this.withPanel({ ...this.panel(), previewing: !this.panel().previewing });
  }

  // Your answer closes the diff, or not, wherever it's open, as the option has it.
  answered(answer: Answer) {
    const { run, widths, beside, inPlace } = this.now;
    const next = { run: run.answered(answer), beside: this.place.answered(beside, false, widths), inPlace: this.place.answered(inPlace, true, widths) };
    return this.with(next).settled();
  }

  stopped() {
    return this.with({ run: this.now.run.stopped() }).settled();
  }

  // Claude goes on to the next change, or commits what it made.
  wentOn() {
    const run = this.now.run.wentOn();
    const next = this.with({ run }).settled();
    return run.phase === 'done' ? next.withCommit('8e05b3a', 'Show how long a recipe takes on its card') : next;
  }

  // A subagent commits, whatever Claude itself is doing.
  subagentCommitted() {
    return this.withCommit('c41d7e9', "Add a clock to the site's icons");
  }

  // The window has another width, which leaves this much room (widths). One that's now too narrow
  // for the chat and the side panel shows the chat, as what covers it only does so once you open
  // it.
  resized(widths: PanelWidths) {
    const narrowed = widths.covers() && !this.now.widths.covers();
    return this.with({ widths, ...(narrowed ? { inPlace: DemoSession.shut(this.now.beside) } : {}) });
  }

  // As it is, or once Claude's turn has ended, with the diff closed where the option has that
  // close it.
  private settled() {
    const { run, beside, inPlace } = this.now;
    if (run.workingSince() !== null) return this;
    return this.with({ beside: this.place.ended(beside), inPlace: this.place.ended(inPlace) });
  }

  // The newest commit, which opens the side panel, but never over the chat.
  private withCommit(sha: string, title: string) {
    const { run, beside, inPlace, commits } = this.now;
    const waiting = run.phase === 'asking';
    const commit: DemoCommit = { sha, title, at: Date.now(), arrived: true };
    return this.with({
      commits: [commit, ...commits],
      beside: this.place.reported(beside, waiting),
      inPlace: { ...this.place.reported(inPlace, waiting), open: inPlace.open, before: inPlace.before },
    });
  }

  private withPanel(panel: PanelState) {
    return this.with(this.now.widths.covers() ? { inPlace: panel } : { beside: panel });
  }

  private with(changes: Partial<DemoState>) {
    const next = { ...this.now, ...changes };
    return new DemoSession(this.place, { ...next, beside: this.seen(next.beside), inPlace: this.seen(next.inPlace) });
  }

  // What's new in Artifacts is no longer new once Artifacts is in view.
  private seen(panel: PanelState): PanelState {
    return this.hasInView(panel) ? { ...panel, news: false } : panel;
  }

  private hasInView(panel: PanelState) {
    return panel.open && panel.tab === 'artifacts' && !this.place.showsDiff(panel);
  }

  private static shut(panel: PanelState): PanelState {
    return { ...panel, open: false, diff: false, before: undefined };
  }
}
