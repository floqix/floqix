import { useEffect, useRef, useState } from 'react';
import type { QueuedMessage } from '@/lib/interfaces/QueuedMessage';
import { SteerMessage } from '../steerMessage';

// Steering queued messages into the turn Claude is working on (see SteerMessage.send), for
// the queue over the text box (see QueuedMessages): which are on their way, and why
// steering one failed, which shows under it until Claude's turn ends, when the queued
// messages go next, so it no longer matters. A message on its way keeps its place until
// it's gone, and then leaves the queue.
export class QueueSteering {
  // Steering for the queue (messages, the next first) of the component that calls it,
  // into the claude run with the ID runId, null while Claude works on none. steer(id)
  // steers the message with that ID, and once it's on its way hands it to onSteered, with
  // when it went (at); isUnderWay(id) says whether it's on its way, and errorOf(id) why it
  // couldn't go, if it couldn't. It also steers the next message once for each press of
  // Ctrl/Cmd+Enter in the empty text box, which TextBox gives a new id, in
  // steerNextRequest.
  static useQueueSteering(
    messages: QueuedMessage[],
    runId: string | null,
    steerNextRequest: number,
    onSteered: (message: QueuedMessage & { at: number }) => void,
  ) {
    // The messages on their way into Claude's turn, by ID, and why steering one failed.
    const [underWay, setUnderWay] = useState(() => new Set<string>());
    const [errors, setErrors] = useState<Record<string, string>>({});
    // The id of the press of Ctrl/Cmd+Enter that last steered the next message.
    const steeredNextFor = useRef(steerNextRequest);
    const canSteer = runId !== null;

    // Once Claude's turn ends, the queued messages go next, so why a steer failed no
    // longer matters.
    useEffect(() => {
      if (!canSteer) setErrors({});
    }, [canSteer]);

    // Each new press steers the next message once: this runs again whenever the tab is
    // shown, which mustn't steer it again.
    useEffect(() => {
      if (steerNextRequest === steeredNextFor.current) return;
      steeredNextFor.current = steerNextRequest;
      if (messages.length > 0) steer(messages[0].id);
    }, [steerNextRequest]);

    // Steers a queued message into Claude's turn. It leaves the queue once it's on its
    // way; if it can't go, it stays in its place with the reason.
    async function steer(id: string) {
      const message = messages.find((queued) => queued.id === id);
      if (!message || runId === null || underWay.has(id)) return;
      setErrors(({ [id]: _, ...rest }) => rest);
      setUnderWay((current) => new Set(current).add(id));
      const { error } = await SteerMessage.send(runId, message, onSteered);
      setUnderWay((current) => QueueSteering.without(current, id));
      if (error) setErrors((current) => ({ ...current, [id]: error }));
    }

    return {
      steer,
      isUnderWay: (id: string) => underWay.has(id),
      errorOf: (id: string): string | undefined => errors[id],
    };
  }

  // The IDs (ids) but one (id), as a new set.
  private static without(ids: Set<string>, id: string): Set<string> {
    const rest = new Set(ids);
    rest.delete(id);
    return rest;
  }
}
