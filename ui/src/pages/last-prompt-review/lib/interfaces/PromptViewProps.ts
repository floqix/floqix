import type { PromptsAbove } from '../promptsAbove.ts';

// What an option's way of keeping your last prompt in view is given: which of your
// messages are above what the chat shows, and what takes you to one (prompts), and what
// each of them says, in order (texts).
export interface PromptViewProps {
  prompts: PromptsAbove;
  texts: string[];
}
