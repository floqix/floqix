import { useState, useSyncExternalStore } from 'react';
import type { BusItem } from '../../../lib/demoBus';

// Why a list holds still: you've scrolled down it, have an event open, or paused it.
type Reason = 'scrolled' | 'open' | 'paused';

// Keeps option B's list still while you read it, as rows that come in over those you read would
// move them: from the moment there's a reason to, the events that come wait, until you ask for
// them. Nothing moves by itself again until then, even once the reason has gone, unless nothing
// waits.
export class FeedHold {
  private view: { reasons: Reason[]; heldAt: number | null } = { reasons: [], heldAt: null };
  private readonly listeners = new Set<() => void>();

  // One for the component that calls it, which draws again as it changes.
  static useFeedHold() {
    const [hold] = useState(() => new FeedHold());
    useSyncExternalStore(hold.subscribe, hold.current);
    return hold;
  }

  // Whether it's held for reason.
  isHeld(reason: Reason) {
    return this.view.reasons.includes(reason);
  }

  // Those of items that show.
  shown(items: BusItem[]) {
    const { heldAt } = this.view;
    return heldAt === null ? items : items.filter((item) => item.id <= heldAt);
  }

  // Those that wait.
  waiting(items: BusItem[]) {
    const { heldAt } = this.view;
    return heldAt === null ? [] : items.filter((item) => item.id > heldAt);
  }

  // Holds the list for reason, at the latest event so far, unless it's held already.
  hold(reason: Reason, latestId: number) {
    const { reasons, heldAt } = this.view;
    if (reasons.includes(reason)) return;
    this.change({ reasons: [...reasons, reason], heldAt: heldAt ?? latestId });
  }

  // The reason has gone. Events come in by themselves again if it was the last, and none waits.
  letGo(reason: Reason, latestId: number) {
    const { reasons, heldAt } = this.view;
    if (!reasons.includes(reason)) return;
    const left = reasons.filter((each) => each !== reason);
    this.change({ reasons: left, heldAt: left.length === 0 && heldAt === latestId ? null : heldAt });
  }

  // Shows those that wait, up to the latest. While there's a reason to, it holds at that one.
  showLatest(latestId: number) {
    const { reasons } = this.view;
    this.change({ reasons, heldAt: reasons.length > 0 ? latestId : null });
  }

  // Starts afresh, as once every event has been cleared.
  reset() {
    this.change({ reasons: [], heldAt: null });
  }

  private readonly subscribe = (listener: () => void) => {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  };

  private readonly current = () => this.view;

  private change(view: FeedHold['view']) {
    this.view = view;
    for (const listener of this.listeners) listener();
  }
}
