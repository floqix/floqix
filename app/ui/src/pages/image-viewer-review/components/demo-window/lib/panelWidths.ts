import { useState } from 'react';
import { ChangeNotifier } from '@/lib/changeNotifier';

// How wide the side panel of a demo's window is, in px, from how wide the window is without the
// sidebar. They're the app's own (see ChatSidePanel and SidePanelRoom), at their defaults, with an
// image as wide as a preview.
export class PanelWidths {
  // The narrowest that the side panel gets, and the chat beside an image in it.
  private static readonly LEAST = 340;
  private static readonly CHAT = 440;

  private readonly changes = new ChangeNotifier();
  private window = 0;

  static usePanelWidths() {
    const [widths] = useState(() => new PanelWidths());
    ChangeNotifier.useChanges(widths.changes);
    return widths;
  }

  // The window's ref.
  readonly windowRef = (window: HTMLElement | null) => {
    if (!window) return;
    const observer = new ResizeObserver(() => this.measure(window));
    this.measure(window);
    observer.observe(window);
    return () => observer.disconnect();
  };

  // Whether there's no room for the two side by side, so that the side panel covers the chat.
  covers() {
    return this.window < PanelWidths.LEAST + PanelWidths.CHAT;
  }

  // With the tab named tab open.
  of(tab: string) {
    return tab === 'image' ? this.within(1600, PanelWidths.CHAT) : this.within(500, 560);
  }

  // As wide as widest, but leaving the chat at least chat, unless that takes it under the narrowest
  // it gets.
  private within(widest: number, chat: number) {
    return this.covers() ? this.window : Math.max(PanelWidths.LEAST, Math.min(widest, this.window - chat));
  }

  private measure(window: HTMLElement) {
    if (window.clientWidth === this.window) return;
    this.window = window.clientWidth;
    this.changes.notify();
  }
}
