// What you sent last, while it's to go again now that Claude is signed in on the chat's
// host (see sendAgain in ClaudeInput.tsx): the ID of its new run, and the account Claude is
// signed in as, when claude names one.
export interface ResentMessage {
  id: string;
  account?: string;
}
