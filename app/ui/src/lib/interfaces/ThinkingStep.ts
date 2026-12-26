// The summary of Claude's thinking, when claude sends one.
export interface ThinkingStep {
  id: string;
  type: 'thinking';
  text: string;
  parent?: string;
}
