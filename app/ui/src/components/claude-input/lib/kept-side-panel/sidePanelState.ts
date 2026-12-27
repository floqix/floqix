// Its imports come by their path rather than through @/, and with their extension, so the
// test beside this file, which Node runs, can load it.
import type { ReportedArtifact } from '../../../../lib/bridge.ts';
import type { ChatUiState } from '../../../../lib/interfaces/ChatUiState.ts';
import { ChatArtifacts } from '../chatArtifacts.ts';

type PanelTab = ChatUiState['sidePanelTab'];

// Whether the panel is open beside the chat, and its tab, which it has while it's closed too.
type Beside = { open: boolean; tab: PanelTab };

// What the panel shows beside the chat, and what it showed there as you opened the diff of a
// change from the permission prompt (before). Then whether the window is too narrow for both
// (tooNarrow), the tab that covers the chat there, if any does (over), and whether Artifacts has
// something new that you haven't seen (news).
type Showing = Beside & { before?: Beside; tooNarrow: boolean; over?: PanelTab; news: boolean };

// What a chat's side panel shows (see ChatSidePanel), and what it shows next: as you open and
// close it, with its button or Ctrl+Shift+B, and pick its tabs; as you open the diff of a change
// that Claude asks to make, in its Changes tab, close it and answer; and, as the user picked from
// a design review, by itself as a new commit, pull request or preview Claude reports in the chat
// arrives. As the user asked, it opens so for each one, and for a preview Claude reports again
// once it has changed it, even after you've closed it.
//
// In a window too narrow for the chat and the panel, it covers the chat instead, which it does
// only once you open it, so it starts closed there each time the window becomes that narrow. What
// it shows beside the chat is kept meanwhile, for when there's room again.
//
// It never changes: each thing that happens gives another, for the chat to keep in its place.
export class SidePanelState {
  private readonly showing: Showing;

  // Artifacts has nothing new once it's in view.
  private constructor(showing: Showing) {
    const seesArtifacts = SidePanelState.tabInView(showing) === 'artifacts';
    this.showing = { ...showing, news: showing.news && !seesArtifacts };
  }

  // The panel of a chat that starts, or starts over, as the chat last kept it (panel and tab),
  // or closed, on Artifacts. hasChange says whether there's a change for its Changes tab.
  static ofKept(panel: ChatUiState['sidePanel'] | undefined, tab: PanelTab = 'artifacts', hasChange = false) {
    return new SidePanelState({ open: panel === 'open', tab: tab === 'changes' && !hasChange ? 'artifacts' : tab, tooNarrow: false, news: false });
  }

  isOpen() {
    return SidePanelState.tabInView(this.showing) !== undefined;
  }

  // The tab it shows, or, while it's closed, would show if you opened it.
  tab(): PanelTab {
    return SidePanelState.tabInView(this.showing) ?? this.showing.tab;
  }

  // Whether it's open on tab.
  shows(tab: PanelTab) {
    return SidePanelState.tabInView(this.showing) === tab;
  }

  // Whether the window is too narrow for both, so that it covers the chat while it's open.
  isTooNarrow() {
    return this.showing.tooNarrow;
  }

  // Whether it covers the chat now.
  covers() {
    return this.showing.tooNarrow && this.isOpen();
  }

  // Whether Artifacts has something new that you haven't seen.
  hasNews() {
    return this.showing.news;
  }

  // Whether closing the diff would go back to Artifacts, so what's open there, such as a
  // preview's page, goes on under the diff.
  returnsToArtifacts() {
    const { tooNarrow, before } = this.showing;
    return !tooNarrow && this.shows('changes') && before?.open === true && before.tab === 'artifacts';
  }

  // What the chat keeps of it, for when it starts over: whether it's open beside the chat, and
  // its tab there.
  kept(): Pick<ChatUiState, 'sidePanel' | 'sidePanelTab'> {
    const { open, tab } = this.showing;
    return { sidePanel: open ? 'open' : 'closed', sidePanelTab: tab };
  }

  // Once the window has become too narrow for both, or has room for both again (tooNarrow).
  resized(tooNarrow: boolean) {
    return tooNarrow === this.showing.tooNarrow ? this : this.with({ tooNarrow, over: undefined });
  }

  // Once you've opened it or closed it.
  toggled() {
    const { open, tab, tooNarrow, over } = this.showing;
    if (tooNarrow) return this.with({ over: over === undefined ? tab : undefined });
    return this.with({ open: !open, before: undefined });
  }

  // Once you've picked a tab in it.
  tabPicked(tab: PanelTab) {
    return this.with({ tab, before: undefined, ...(this.covers() ? { over: tab } : {}) });
  }

  // Once you've opened the diff of the change that Claude asks to make, from the permission
  // prompt.
  diffOpened() {
    const { open, tab, tooNarrow } = this.showing;
    if (tooNarrow) return this.with({ over: 'changes' });
    return this.with({ open: true, tab: 'changes', before: { open, tab } });
  }

  // Once you've closed the diff there: back to what the panel showed as you opened it, or
  // closed, when you came to the Changes tab yourself.
  diffClosed() {
    const { tooNarrow, before } = this.showing;
    if (tooNarrow) return this.with({ over: undefined });
    return this.with({ open: false, ...before, before: undefined });
  }

  // Once you've answered what Claude asked: beside the chat, the tab stays open, for the next
  // change, and over the chat, it gives the chat back, and is the one the panel opens on next.
  answered() {
    return this.covers() ? this.with({ tab: this.tab(), over: undefined }) : this;
  }

  // Once Claude has reported something (reported) in a chat whose artifacts were artifacts. When
  // it's news to the chat (see ChatArtifacts.isNews), the panel opens on Artifacts, but never
  // over the chat by itself. Nor does it take the place of a diff in view of a change that waits
  // for your answer (waiting): Artifacts then says it has something new, and is what closing the
  // diff goes back to.
  reported(artifacts: ReportedArtifact[], reported: ReportedArtifact, waiting: boolean) {
    if (!ChatArtifacts.isNews(artifacts, reported)) return this;
    const { open, tab, over } = this.showing;
    const onArtifacts: Beside = { open: true, tab: 'artifacts' };
    const keepsBeside = waiting && open && tab === 'changes';
    const keepsOver = over === undefined || (waiting && over === 'changes');
    return this.with({
      ...(keepsBeside ? { before: onArtifacts } : { ...onArtifacts, before: undefined }),
      ...(keepsOver ? {} : { over: 'artifacts' }),
      news: true,
    });
  }

  private with(changes: Partial<Showing>) {
    return new SidePanelState({ ...this.showing, ...changes });
  }

  // The tab in view, or undefined while the panel is closed.
  private static tabInView({ open, tab, tooNarrow, over }: Showing) {
    if (tooNarrow) return over;
    return open ? tab : undefined;
  }
}
