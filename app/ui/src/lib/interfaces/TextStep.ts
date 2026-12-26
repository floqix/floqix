// What Claude wrote between its tool calls.
export interface TextStep {
  id: string;
  type: 'text';
  text: string;
  parent?: string;
}
