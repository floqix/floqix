// A line of a demo's conversation: your message, Claude's reply, or a step Claude took,
// with its verb, what it acted on (text), its line counts, and whether its command
// failed.
export interface ChatLine {
  id: string;
  kind: 'you' | 'step' | 'reply';
  text: string;
  verb?: 'Read' | 'Edited' | 'Created' | 'Ran';
  additions?: number;
  deletions?: number;
  failed?: boolean;
}
