import type { ChatSize } from '../../lib/interfaces/ChatSize.ts';
import type { Step } from '../../lib/interfaces/Step.ts';
import type { ChatContent } from './ChatContent.ts';

// What each chat that the page has drawn has to show, by its tab's ID, for the hang log to say how
// much that is (see PageHangLog). It's counted only as the log asks, as a chat can have thousands of
// steps, and changes with each one.
export class ShownChats {
  private readonly contents = new Map<number, ChatContent>();

  // The chat of the tab with the ID tabId shows content from now on.
  shows(tabId: number, content: ChatContent) {
    this.contents.set(tabId, content);
  }

  // That chat has gone from the page.
  remove(tabId: number) {
    this.contents.delete(tabId);
  }

  // How much there is in that chat, or nothing when it isn't on the page.
  sizeOf(tabId: number) {
    const content = this.contents.get(tabId);
    return content && ShownChats.size(content);
  }

  private static size({ messages, turn }: ChatContent): ChatSize {
    const steps = messages.flatMap((message) => message.steps ?? []);
    return { messages: messages.length, ...ShownChats.count(steps), ...(turn && { turn: ShownChats.count(turn) }) };
  }

  private static count(steps: Step[]) {
    const subagentSteps = steps.filter((step) => step.parent !== undefined).length;
    return { steps: steps.length - subagentSteps, subagentSteps };
  }
}
