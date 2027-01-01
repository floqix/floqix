import { ContainerState } from './containerState.main.ts';

// The app's container hasn't been created yet (see ContainerState).
export class MissingState extends ContainerState {
  readonly text = 'missing';
}
