import { Tone } from './tone.ts';

// A figure that reads as it should, in near-black.
export class NormalTone extends Tone {
  readonly textClass = 'text-foreground';
  readonly rank = 0;
}
