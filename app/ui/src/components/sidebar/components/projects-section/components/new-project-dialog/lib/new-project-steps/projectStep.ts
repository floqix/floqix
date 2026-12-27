import type { Host } from '../../../../../../../../lib/bridge.ts';
import { NewProjectStep } from './newProjectStep.ts';

// The New project dialog's step that asks for the project's name and, on the local machine
// or an SSH host, its folder, titled for the host it's on (host), and saying where its
// sessions run: in a container, in the folder the container's projects work in
// (containerFolder).
export class ProjectStep extends NewProjectStep {
  readonly key = 'project';
  private readonly containerFolder: string;

  constructor(containerFolder: string) {
    super();
    this.containerFolder = containerFolder;
  }

  title(host?: Host) {
    return host ? `New project on ${host.name}` : 'New project';
  }

  description(host?: Host) {
    if (host?.linux) return `Its sessions run on ${host.name}, as ${host.linux.user}, in its folder there.`;
    if (host) return `Its sessions run in the container on ${host.name}, in ${this.containerFolder}.`;
    return 'Its sessions work in its folder, as if Claude Code were started there.';
  }
}
