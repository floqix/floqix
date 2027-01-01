// A folder of the container's machine that the container is to have mounted: its absolute path there
// (source), as you typed or picked it, where Claude finds it in the container (target), and whether
// Claude can only read it (readOnly). Its ID tells it from the others. A change to it gives another
// one, so that what a container was created with stays as it was.
export class FolderMount {
  // Where a folder goes in the container, under its own name, until you give it another path: with
  // the container's own projects.
  private static readonly PLACE = '/workspace';

  // Where the container keeps files of its own, which a folder mounted there would hide.
  private static readonly TAKEN = ['/bin', '/etc', '/home', '/home/claude', '/home/claude/.claude', '/lib', '/root', '/sbin', '/tmp', '/usr', '/var', '/var/lib/host-server', '/workspace'];

  readonly id: number;
  readonly source: string;
  readonly readOnly: boolean;
  private readonly givenTarget?: string;

  constructor(id: number, source = '', readOnly = false, givenTarget?: string) {
    this.id = id;
    this.source = source;
    this.readOnly = readOnly;
    this.givenTarget = givenTarget;
  }

  withSource(source: string) {
    return new FolderMount(this.id, source, this.readOnly, this.givenTarget);
  }

  withReadOnly(readOnly: boolean) {
    return new FolderMount(this.id, this.source, readOnly, this.givenTarget);
  }

  withTarget(target: string) {
    return new FolderMount(this.id, this.source, this.readOnly, target);
  }

  // The folder's own name, the last part of its path.
  name() {
    return this.source.trim().split(/[\\/]+/).filter(Boolean).at(-1) ?? '';
  }

  target() {
    if (this.givenTarget !== undefined) return this.givenTarget;
    return this.name() ? `${FolderMount.PLACE}/${this.name()}` : '';
  }

  // What's wrong with its path in the container, or nothing.
  targetProblem() {
    const target = this.target().trim();
    if (!this.source.trim()) return undefined;
    if (!target.startsWith('/')) return 'Give an absolute path in the container, starting with /.';
    const path = target.replace(/\/+$/, '');
    if (path && !FolderMount.TAKEN.includes(path)) return undefined;
    return `The container keeps files of its own in ${target}, which the folder would hide. Give it a path inside ${path || '/workspace'}.`;
  }

  // The option of docker run that mounts it.
  option() {
    return `--mount "type=bind,source=${this.source.trim()},target=${this.target().trim()}${this.readOnly ? ',readonly' : ''}"`;
  }
}
