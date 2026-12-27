import { Tone } from './tone.ts';

// A figure worth a look, in orange.
export class WarnTone extends Tone {
  readonly textClass = 'text-warning';
  readonly rank = 1;
}
