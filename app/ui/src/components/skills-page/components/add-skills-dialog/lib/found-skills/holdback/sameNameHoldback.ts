import { Holdback } from './holdback.ts';

// Another skill in the list has the skill's name, so it starts unchecked.
export class SameNameHoldback extends Holdback {
  override readonly note = 'Same name as one in your list';
}
