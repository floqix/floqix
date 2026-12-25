// What a demo's conversation shows: a message you sent, or a note of what the app did,
// such as installing a skill.
export interface SentItem {
  id: number;
  type: 'message' | 'note';
  text: string;
}
