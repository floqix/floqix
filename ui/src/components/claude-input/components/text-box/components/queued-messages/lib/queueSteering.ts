import { useEffect, useRef, useSyncExternalStore } from 'react';
import type { QueuedMessage } from '@/lib/interfaces/QueuedMessage';
import { SteerMessage } from '@/components/claude-input/components/text-box/lib/steerMessage';

// The queued messages on their way into Claude's turn, by ID, and why steering one
// failed.
type Steers = { underWay: Set<string>; errors: Record<string, string> };

// What a message takes once it's on its way: it, with when it went (at).
type OnSteered = (message: QueuedMessage & { at: number }) => void;

// Steering queued messages into the turn Claude is working on (see SteerMessage.send), for
// the queue over the text box (see QueuedMessages): which are on their way, and why
// steering one failed, which shows under it until Claude's turn ends, when the queued
// messages go next, so it no longer matters. A message on its way keeps its place until
// it's gone, and then leaves the queue. One QueueSteering is made by useQueueSteering for
// the queue that calls it.
export class QueueSteering {
  // The steers under way and those that failed, and what to tell when they change.
  private now: Steers = { underWay: new Set(), errors: {} };
  private readonly listeners = new Set<() => void>();
  // The id of the press of Ctrl/Cmd+Enter that last steered the next message.
  private steeredNextFor: number;

  constructor(steerNextRequest: number) {
    this.steeredNextFor = steerNextRequest;
  }

  // The steering of the queue (messages, the next first) that calls it, made once for it,
  // which draws the queue again each time a steer starts or ends. Claude works on the
  // claude run with the ID runId, null while it works on none, and onSteered takes each
  // message once it's on its way. It steers the next message once for each press of
  // Ctrl/Cmd+Enter in the empty text box, which TextBox gives a new ID, in
  // steerNextRequest.
  static useQueueSteering(messages: QueuedMessage[], runId: string | null, steerNextRequest: number, onSteered: OnSteered): QueueSteering {
    const made = useRef<QueueSteering | null>(null);
    made.current ??= new QueueSteering(steerNextRequest);
    const steering = made.current;
    useSyncExternalStore(steering.subscribe, steering.steers);
    const canSteer = runId !== null;

    // Once Claude's turn ends, the queued messages go next, so why a steer failed no
    // longer matters.
    useEffect(() => {
      if (!canSteer) steering.forgetErrors();
    }, [canSteer]);

    // Each new press steers the next message once: this runs again whenever the tab is
    // shown, which mustn't steer it again.
    useEffect(() => {
      if (steering.isNewPress(steerNextRequest) && messages.length > 0) void steering.steer(messages[0], runId, onSteered);
    }, [steerNextRequest]);

    return steering;
  }

  // Steers a queued message (message) into the run with the ID runId, unless Claude works
  // on none, or it's on its way already. It leaves the queue once it's on its way, through
  // onSteered; if it can't go, it stays in its place with the reason.
  async steer(message: QueuedMessage, runId: string | null, onSteered: OnSteered) {
    const id = message.id;
    if (runId === null || this.now.underWay.has(id)) return;
    const { [id]: _, ...errors } = this.now.errors;
    this.change({ underWay: new Set(this.now.underWay).add(id), errors });
    const { error } = await SteerMessage.send(runId, message, onSteered);
    const underWay = new Set(this.now.underWay);
    underWay.delete(id);
    this.change({ underWay, errors: error ? { ...this.now.errors, [id]: error } : this.now.errors });
  }

  // Whether the message with the ID id is on its way.
  isUnderWay(id: string): boolean {
    return this.now.underWay.has(id);
  }

  // Why steering the message with the ID id failed, if it did.
  errorOf(id: string): string | undefined {
    return this.now.errors[id];
  }

  // Forgets why steers failed.
  private forgetErrors() {
    this.change({ ...this.now, errors: {} });
  }

  // Whether a press of Ctrl/Cmd+Enter, by its ID (press), is one the queue hasn't steered
  // for yet, which it now has.
  private isNewPress(press: number): boolean {
    if (press === this.steeredNextFor) return false;
    this.steeredNextFor = press;
    return true;
  }

  private readonly subscribe = (listener: () => void) => {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  };

  private readonly steers = () => this.now;

  private change(steers: Steers) {
    this.now = steers;
    for (const listener of this.listeners) listener();
  }
}
