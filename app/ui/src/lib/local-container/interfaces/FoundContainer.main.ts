import type { ContainerState } from '../container-state/containerState.main.ts';

// The app's container on the local machine, as Docker finds it (see LocalContainer): what state
// it's in, and the local machine's folder that it has mounted (mount), if it has one.
export interface FoundContainer {
  state: ContainerState;
  mount?: string;
}
