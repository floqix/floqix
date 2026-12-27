import { ContainerState } from './containerState.main.ts';

// The app's container is there, but stopped (see ContainerState).
export class StoppedState extends ContainerState {
  readonly text = 'stopped';
}
