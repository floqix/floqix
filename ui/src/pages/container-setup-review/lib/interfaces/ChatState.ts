// A demo's chat: what you've sent, each with when, and Claude's answer once it has one;
// whether one was sent before Claude was signed in; and the messages held until it is.
export interface ChatState {
  turns: { id: string; prompt: string; at: number; reply: string | null }[];
  sentSignedOut: boolean;
  held: string[];
}
