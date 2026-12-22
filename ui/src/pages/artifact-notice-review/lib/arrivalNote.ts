import { useEffect, useState, useSyncExternalStore } from 'react';
import type { ReportedArtifact } from '@/lib/bridge';
import type { DemoChat } from './demoChat';

// Option E's note: which of a demo chat's commits and pull requests it tells of, and for
// how long. A commit or pull request that arrives while you watch with the side panel
// closed shows the note for six seconds; one that arrives while it shows joins it and
// starts the six seconds again; pointing at it holds it; and once it goes, the next
// arrival starts a new one. Nothing that arrived while you were away shows one.
export class ArrivalNote {
  private static readonly SHOWS_MS = 6_000;

  private readonly listeners = new Set<() => void>();
  private version = 0;
  private from = 0;
  private upTo = 0;
  private showing = false;
  private held = false;
  private timer: ReturnType<typeof setTimeout> | undefined;

  readonly subscribe = (listener: () => void) => {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  };

  readonly snapshot = () => this.version;

  // What the note tells of, from the chat's commits and pull requests (artifacts), the
  // first first: none while it's away.
  tellsOf(artifacts: ReportedArtifact[]) {
    return this.showing ? artifacts.slice(this.from, this.upTo) : [];
  }

  // Keeps the note while you point at it.
  hold() {
    this.held = true;
    this.stopClock();
  }

  // Lets it go six seconds after you stop pointing at it.
  release() {
    this.held = false;
    this.startClock();
  }

  // Takes it away, as when you open the side panel from it.
  dismiss() {
    this.showing = false;
    this.stopClock();
    this.changed();
  }

  stop() {
    this.stopClock();
  }

  // A demo's note, which follows chat: it shows as things arrive while you watch with the
  // panel closed, and goes when the chat starts over or you come back later.
  static useArrivalNote(chat: DemoChat) {
    const [note] = useState(() => new ArrivalNote());
    useSyncExternalStore(note.subscribe, note.snapshot);
    const arrived = chat.artifacts().length;
    const watching = chat.moment() === 'watch';
    const panelOpen = chat.isPanelOpen();

    useEffect(() => {
      note.follow(arrived, watching, panelOpen);
    }, [note, arrived, watching, panelOpen]);

    useEffect(() => () => note.stop(), [note]);
    return note;
  }

  // Takes in how many have arrived (arrived): any new ones while you watch with the panel
  // closed show the note, or join it. The chat starting over, coming back later, or the
  // panel opening takes it away.
  private follow(arrived: number, watching: boolean, panelOpen: boolean) {
    if (!watching || arrived < this.upTo || panelOpen) {
      this.upTo = arrived;
      if (this.showing) this.dismiss();
      return;
    }
    if (arrived === this.upTo) return;
    if (!this.showing) this.from = this.upTo;
    this.upTo = arrived;
    this.showing = true;
    if (!this.held) this.startClock();
    this.changed();
  }

  private startClock() {
    this.stopClock();
    this.timer = setTimeout(() => this.dismiss(), ArrivalNote.SHOWS_MS);
  }

  private stopClock() {
    if (this.timer !== undefined) clearTimeout(this.timer);
    this.timer = undefined;
  }

  private changed() {
    this.version += 1;
    for (const listener of this.listeners) listener();
  }
}
