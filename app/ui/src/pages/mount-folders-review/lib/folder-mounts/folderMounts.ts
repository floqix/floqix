import type { FolderMount } from './folderMount';

// The folders that a container has mounted, or is to have, in the order you added them (see
// FolderMount). A change to them gives others, so that what a container was created with stays as it
// was.
export class FolderMounts {
  private readonly mounts: readonly FolderMount[];

  constructor(mounts: readonly FolderMount[] = []) {
    this.mounts = mounts;
  }

  all() {
    return this.mounts;
  }

  // These with mount too, in place of the one with its ID, or after the others.
  with(mount: FolderMount) {
    if (!this.mounts.some(({ id }) => id === mount.id)) return new FolderMounts([...this.mounts, mount]);
    return new FolderMounts(this.mounts.map((each) => (each.id === mount.id ? mount : each)));
  }

  // These without the one whose ID is id.
  without(id: number) {
    return new FolderMounts(this.mounts.filter((mount) => mount.id !== id));
  }

  // Whether Docker would mount the same for these as for others.
  areSameAs(others: FolderMounts) {
    return this.options().join() === others.options().join();
  }

  // The options of docker run that mount them, one for each.
  options() {
    return this.mounts.map((mount) => mount.option());
  }

  // Where path, one in the container, is on its machine, when it's in one of them.
  sourceOf(path: string) {
    const mount = this.mounts.find((each) => path === each.target() || path.startsWith(`${each.target()}/`));
    if (!mount) return undefined;
    const inside = path.slice(mount.target().length);
    return `${mount.source}${mount.source.includes('\\') ? inside.replaceAll('/', '\\') : inside}`;
  }

  // How many there are, in words.
  inWords() {
    return this.mounts.length === 1 ? '1 folder' : `${this.mounts.length} folders`;
  }
}
