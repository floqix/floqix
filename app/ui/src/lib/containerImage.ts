// The app's container's image, which GitHub publishes (see "Versions" in app/host/CLAUDE.md,
// at the repository's root): the latest, from the last version or the last release of the
// container alone. The app starts the container on the local machine from it (see
// LocalContainer), and so does the command it gives you for a remote host (see
// ContainerCommand).
export class ContainerImage {
  static readonly NAME = 'ghcr.io/floqix/floqix';
  static readonly TAG = 'latest';
}
