import { ContainerTestHost } from './containerTestHost.ts';

// One to run the app's container on that has no Docker yet, as a new server doesn't.
export class DockerlessTestHost extends ContainerTestHost {
  protected override readonly image = 'test-host';
}
