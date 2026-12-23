import { useState, useSyncExternalStore } from 'react';
import type { Problems } from '@/components/sidebar/components/projects-section/components/new-project-dialog/lib/Problems';
import type { DemoProject } from './interfaces/DemoProject';
import { SampleProjects } from './sampleProjects';

// What a demo's New project has been given so far: the machine it's on (hostId, the
// container on a host, or none for this computer, or a new container, which option D sets
// up in New project itself), its name, and on this computer its folder, and what's wrong
// with them once Create project has looked, by field. It checks them as New project does
// (see NewProjectDialog), but for whether a folder on this computer is there, which a demo
// can't look at, so it only asks for one. A project in a container works in /workspace
// there, so it takes no folder.
//
// Each demo has one, made by useProjectDraft, which draws the demo again as it changes.
export class ProjectDraft {
  private machine: number | undefined = undefined;
  private onNewHost = false;
  private nameText = '';
  private folderText = '';
  private found: Problems = {};
  private readonly listeners = new Set<() => void>();
  // Goes up with each change, for React to tell one state from the next.
  private version = 0;

  // The draft of the demo that calls it, made once for it, which draws the demo again
  // each time it changes.
  static useProjectDraft() {
    const [draft] = useState(() => new ProjectDraft());
    useSyncExternalStore(draft.subscribe, draft.getVersion);
    return draft;
  }

  // A folder's own name, the last part of its path: "website" for ~/code/website.
  static folderName(folder: string) {
    return folder.split(/[\\/]+/).filter(Boolean).pop() ?? '';
  }

  hostId() {
    return this.machine;
  }

  // Whether it's in a new container, which New project sets up as it adds the project.
  newHost() {
    return this.onNewHost;
  }

  name() {
    return this.nameText;
  }

  folder() {
    return this.folderText;
  }

  problems() {
    return this.found;
  }

  // Empties it, on this computer or in the container on the host numbered hostId, as New
  // project does each time it opens.
  startOver(hostId?: number) {
    this.machine = hostId;
    this.onNewHost = false;
    this.nameText = '';
    this.folderText = '';
    this.found = {};
    this.changed();
  }

  // Picks the machine it's on. A folder on one machine means nothing on another, so it
  // goes with the machine.
  pickMachine(hostId: number | undefined) {
    this.machine = hostId;
    this.onNewHost = false;
    this.folderText = '';
    this.found = { name: this.found.name };
    this.changed();
  }

  // Puts it in a new container, which New project sets up as it adds the project.
  pickNewHost() {
    this.machine = undefined;
    this.onNewHost = true;
    this.folderText = '';
    this.found = { name: this.found.name };
    this.changed();
  }

  changeName(name: string) {
    this.nameText = name;
    this.found = { folder: this.found.folder };
    this.changed();
  }

  changeFolder(folder: string) {
    this.folderText = folder;
    this.found = { name: this.found.name };
    this.changed();
  }

  // The project to add, once it has a name, and on this computer a folder, as in a
  // container (inContainer) it works in /workspace there; otherwise nothing, keeping
  // what's wrong for the fields to show until they change.
  project(inContainer: boolean): Pick<DemoProject, 'name' | 'path' | 'hostId'> | undefined {
    const name = this.nameText.trim();
    const path = inContainer ? SampleProjects.CONTAINER_FOLDER : this.folderText.trim();
    const found: Problems = {};
    if (!name) found.name = 'Give the project a name.';
    if (!path) found.folder = "Write the folder's full path, or pick it with Browse….";
    this.found = found;
    this.changed();
    if (found.name || found.folder) return undefined;
    return { name, path, hostId: this.machine };
  }

  private readonly subscribe = (listener: () => void) => {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  };

  private readonly getVersion = () => this.version;

  private changed() {
    this.version++;
    for (const listener of this.listeners) listener();
  }
}
