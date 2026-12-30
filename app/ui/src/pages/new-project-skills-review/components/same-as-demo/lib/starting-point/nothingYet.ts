import { StartingPoint } from './startingPoint';

// No skills at all, for you to pick each yourself.
export class NothingYet extends StartingPoint {
  readonly name = 'None';
  readonly note = 'Pick each one yourself';
  readonly picks: string[] = [];
  readonly same = 'Nothing picked yet.';
  readonly changed = '';
}
