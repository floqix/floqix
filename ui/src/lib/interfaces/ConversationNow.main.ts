import type { ChatMessage, Step } from '../bridge.ts';

// What has been said in a session, as it is now (see AllSessions): its messages, with the
// answers that have come since the page last saved them, and the steps Claude has taken so far
// on the turn it's at work on (steps), which no message has yet, or undefined while it works
// on none.
export interface ConversationNow {
  messages: ChatMessage[];
  steps?: Step[];
}
