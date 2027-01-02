import type { Container } from './Container.ts';

// What the app's container is created with, beside its name and its image (see
// AppContainer.settings).
export interface CreateOptions {
  // The port of the host to publish its server on, or 0 for any that's free.
  port: number;

  // The folder of the host's to mount (see MountedFolder), or '' for none. Left out, it has the
  // one that old has.
  mount?: string;

  // The container it takes the place of, if there's one, and the environment variables that
  // container's image sets.
  old?: { container: Container; imageEnv: string[] };
}
