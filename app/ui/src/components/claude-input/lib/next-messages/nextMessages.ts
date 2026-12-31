import { useMemo } from 'react';
import type { NextMessageSources } from './NextMessageSources.ts';
import { NextQueuedMessage } from './nextQueuedMessage.ts';
import { NextResentMessage } from './nextResentMessage.ts';
import { NextTaskMessage } from './nextTaskMessage.ts';

// Picks the message that goes to Claude next in a chat, of those that are in line to go (see
// NextMessage): the first to come in line, as the chat has only one there at a time. It's in line
// until Claude begins on it, which is at once, unless the session has to wait its turn to run, as
// its project runs as many sessions as it may (see ConcurrencyManager). Its tests run it in Node.
export class NextMessages {
  // The next message of a chat with sources, or undefined while none is in line, or Claude works.
  static of({ working, hasBackgroundWork, queue, messageToResend, resent, taskPrompt, taskImages = [], taskRun }: NextMessageSources) {
    if (working) return undefined;
    if (resent && messageToResend) return new NextResentMessage(resent, messageToResend, hasBackgroundWork);
    const queued = queue.inLine();
    if (queued) return new NextQueuedMessage(queued);
    if (taskRun && taskPrompt !== undefined) return new NextTaskMessage(taskRun, { text: taskPrompt, files: taskImages });
    return undefined;
  }

  // The next message of the chat that calls it, with sources as the chat has them now: the same
  // one for as long as nothing of it changes.
  static useNextMessage(sources: NextMessageSources) {
    const { working, hasBackgroundWork, queue, messageToResend, resent, taskPrompt, taskImages, taskRun } = sources;
    const keepsSession = resent !== undefined && hasBackgroundWork;
    return useMemo(() => NextMessages.of(sources), [working, keepsSession, queue.inLine(), messageToResend, resent, taskPrompt, taskImages, taskRun]);
  }
}
