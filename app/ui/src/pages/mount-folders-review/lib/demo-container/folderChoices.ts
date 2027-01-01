import { IdSource } from '@/lib/idSource';
import type { DemoMachine } from '../demo-machine/demoMachine';
import { FolderMount } from '../folder-mounts/folderMount';
import { FolderMounts } from '../folder-mounts/folderMounts';

// The folders you're choosing for a demo's container, out of those on its machine: the ones so far,
// what's wrong with each, and the system's folder picker while it's open, which a remote host's
// folders can't be picked in. Each change goes to onChange, for the container to go on.
export class FolderChoices {
  // How long after the last key you press what you typed is taken as it is, in ms, so that nothing
  // is said of a path while you type it.
  private static readonly TYPED_MS = 700;

  readonly machine: DemoMachine;
  private readonly onChange: () => void;
  private readonly ids = new IdSource();
  private chosen: FolderMounts;
  // The one you're typing in, by its ID, and what ends that.
  private typingId?: number;
  private typedTimer?: ReturnType<typeof setTimeout>;
  // The one that the folder picker is open for, which may be one to add.
  private pickingFor?: FolderMount;
  // The whole home folders you've said can be mounted all the same, by their mount's ID.
  private readonly allowedHomes = new Map<number, string>();

  constructor(machine: DemoMachine, onChange: () => void) {
    this.machine = machine;
    this.onChange = onChange;
    this.chosen = new FolderMounts();
  }

  mounts() {
    return this.chosen;
  }

  // Adds a folder: one picked in the system's folder picker, or on a remote host, one to type the
  // path of.
  readonly add = () => {
    const mount = this.newMount();
    if (this.machine.isLocal) this.browse(mount);
    else this.choose(this.chosen.with(mount));
  };

  // A folder that isn't among them yet.
  newMount() {
    return new FolderMount(this.ids.newId());
  }

  // Opens the system's folder picker for mount.
  readonly browse = (mount: FolderMount) => {
    this.pickingFor = mount;
    this.onChange();
  };

  // Takes what was picked in the folder picker, which closes, or nothing when it was closed.
  readonly pick = (path?: string) => {
    const mount = this.pickingFor;
    this.pickingFor = undefined;
    if (mount && path !== undefined) this.chosen = this.chosen.with(mount.withSource(path));
    this.onChange();
  };

  isPicking() {
    return this.pickingFor !== undefined;
  }

  // Takes mount as you typed it, in place of what it was.
  readonly type = (mount: FolderMount) => {
    clearTimeout(this.typedTimer);
    this.typingId = mount.id;
    this.typedTimer = setTimeout(() => {
      this.typingId = undefined;
      this.onChange();
    }, FolderChoices.TYPED_MS);
    this.choose(this.chosen.with(mount));
  };

  // Takes mount with what you checked in place of what it was.
  readonly change = (mount: FolderMount) => {
    this.choose(this.chosen.with(mount));
  };

  readonly remove = (id: number) => {
    this.choose(this.chosen.without(id));
  };

  // Goes back to mounts, such as those the container has.
  readonly goBackTo = (mounts: FolderMounts) => {
    this.choose(mounts);
  };

  // Whether each is a folder that can be mounted, and none is still being picked or typed, so the
  // container can have them.
  areFinished() {
    if (this.pickingFor || this.typingId !== undefined) return false;
    return this.chosen.all().every((mount) => mount.source.trim() !== '' && !this.sourceProblem(mount) && !this.targetProblem(mount) && !this.needsYes(mount));
  }

  // What's wrong with the path of mount on its machine, or nothing.
  sourceProblem(mount: FolderMount) {
    return mount.id === this.typingId ? undefined : this.machine.problemWith(mount.source);
  }

  // What's wrong with its path in the container, or nothing.
  targetProblem(mount: FolderMount) {
    if (mount.id === this.typingId) return undefined;
    const isTaken = this.chosen.all().some((other) => other.id < mount.id && mount.target() !== '' && other.target() === mount.target());
    return isTaken ? 'Another folder is at that path in the container already. Give this one another.' : mount.targetProblem();
  }

  // Whether mount is a whole home folder, which has more in it than you may mean Claude to read.
  isHome(mount: FolderMount) {
    return mount.id !== this.typingId && this.machine.folderAt(mount.source)?.isHome === true;
  }

  // Whether mount is a whole home folder that you haven't said can be mounted all the same.
  needsYes(mount: FolderMount) {
    return this.isHome(mount) && this.allowedHomes.get(mount.id) !== mount.source;
  }

  // Mounts mount, a whole home folder, all the same.
  readonly mountAnyway = (mount: FolderMount) => {
    this.allowedHomes.set(mount.id, mount.source);
    this.onChange();
  };

  // Stops what would still happen by itself.
  stop() {
    clearTimeout(this.typedTimer);
  }

  private choose(mounts: FolderMounts) {
    this.chosen = mounts;
    this.onChange();
  }
}
