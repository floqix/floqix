import type { DemoHost } from './interfaces/DemoHost';

// The hosts in the demos, all of them made up.
export class SampleHosts {
  static readonly LOCAL: DemoHost = { id: 1, name: 'Local machine', kind: 'local' };
  static readonly BUILD: DemoHost = { id: 2, name: 'build-box', kind: 'container' };
  static readonly GPU: DemoHost = { id: 3, name: 'gpu-01', kind: 'ssh' };
  static readonly LAB: DemoHost = { id: 4, name: 'lab', kind: 'container' };
  static readonly ALL = [SampleHosts.LOCAL, SampleHosts.BUILD, SampleHosts.GPU, SampleHosts.LAB];
}
