import type { HostProblem } from '../bridge.ts';

// Where getting the container running on the local machine has got to (see LocalContainer in
// localContainer.main.ts), at a step:
// - 'idle': nothing has started, as while what you've typed can't be a folder to mount.
// - 'docker': the app is looking for Docker, and goes on while it isn't there, with why it
//   isn't (problem), once it has looked.
// - 'folder': the app is looking for the folder to mount.
// - 'recreate': the container is there already, without that folder, and has to be recreated to
//   have it, which waits for you to say so (see LocalSetupRequest).
// - 'download': Docker is downloading the container's image: how much of it has come
//   (received), and how big it is (size), once Docker has said, in bytes.
// - 'extract': all of the image has come, and Docker is extracting it.
// - 'start': the container is starting.
// - 'connected': it's running and has answered the app, which reaches it by the line reach
//   (see HostLine).
// - 'failed': something keeps it from going on (problem) at a step (at): 'folder', 'download'
//   or 'start'.
// At each, mount is the folder of the local machine's that the container is to have mounted, or
// has once it's connected, and left out when that's none. From 'extract' on, size is how big the
// image it downloaded is, and left out when it downloaded none, as when the container was there
// already. The steps differ only by a field or two, which what reads them reads by step, so
// they're one interface rather than one each.
export interface LocalSetupState {
  step: string;
  mount?: string;
  problem?: HostProblem;
  received?: number;
  size?: number;
  reach?: string;
  at?: string;
}
