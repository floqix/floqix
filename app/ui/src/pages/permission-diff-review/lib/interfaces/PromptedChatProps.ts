import type { SampleChange } from './SampleChange.ts';

// How you answered: allow lets Claude make the change, and deny stops it.
export type Answer = 'allow' | 'deny';

// What an option's chat is drawn from: the change Claude asks to make (sample), your answer,
// once you've given one, and what takes it (onAnswer). takesFocus says that the prompt takes the
// focus as it comes, as it does in the app, once you've had Claude ask again.
export interface PromptedChatProps {
  sample: SampleChange;
  answer?: Answer;
  takesFocus: boolean;
  onAnswer: (answer: Answer) => void;
}
