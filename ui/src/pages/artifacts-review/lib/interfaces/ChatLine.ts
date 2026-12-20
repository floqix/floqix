// A line of the demos' conversation (see SampleSession and DemoChat): your message or
// Claude's reply (kind 'you' or 'reply', with its text), or a step Claude took (kind
// 'step'): its verb, what it acted on (text), the lines it added and took away, and
// whether the command failed. A step that made something has the name of what it made
// (artifact): a commit's short hash, or the pull request's number as #128.
export interface ChatLine {
  id: string;
  kind: 'you' | 'step' | 'reply';
  text: string;
  verb?: 'Read' | 'Edited' | 'Created' | 'Ran';
  additions?: number;
  deletions?: number;
  failed?: boolean;
  artifact?: string;
}
