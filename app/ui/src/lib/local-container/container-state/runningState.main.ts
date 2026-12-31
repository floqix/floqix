import { ContainerState } from './containerState.main.ts';

// The app's container is running, or restarting (see ContainerState).
export class RunningState extends ContainerState {
  readonly text = 'running';
}
