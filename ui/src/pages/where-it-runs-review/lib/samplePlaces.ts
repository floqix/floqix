import type { SamplePlace } from './interfaces/SamplePlace';

// The containers and hosts a demo lists, the same in every demo so the options compare
// like for like: none at all, as for someone who has only used this computer, or some,
// two containers, one on this computer, and two hosts, one the app can't reach just now.
export class SamplePlaces {
  static readonly NONE: readonly SamplePlace[] = [];

  static readonly SOME: readonly SamplePlace[] = [
    { id: 1, name: 'localhost', kind: 'container' },
    { id: 2, name: 'build-box', kind: 'container' },
    { id: 3, name: 'gpu-server', kind: 'host' },
    { id: 4, name: 'mac-mini', kind: 'host', offline: true },
  ];

  // The places of one kind (kind), in the order they were added.
  static ofKind(places: readonly SamplePlace[], kind: SamplePlace['kind']) {
    return places.filter((place) => place.kind === kind);
  }
}
