import { Tone } from './tone.ts';

// A figure that likely slows the app, in red.
export class BadTone extends Tone {
  readonly textClass = 'text-destructive';
  readonly rank = 2;
}
