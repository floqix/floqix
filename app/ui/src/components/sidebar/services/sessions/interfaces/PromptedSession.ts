// The session that picks a task up, as the message that asks it to sees it (see TaskPrompt):
// its tab's ID, and when you last sent it a message (lastMessageAt), left out for a new one.
export interface PromptedSession {
  id: number;
  lastMessageAt?: number;
}
