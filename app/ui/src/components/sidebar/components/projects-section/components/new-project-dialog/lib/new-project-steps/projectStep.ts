import type { Host } from '../../../../../../../../lib/bridge.ts';
import { NewProjectStep } from './newProjectStep.ts';

// The New project dialog's step that asks for the project's name and its folder, titled for
// the host it's on (host), and saying where its sessions run.
export class ProjectStep extends NewProjectStep {
  readonly key = 'project';

  title(host?: Host) {
    return host ? `New project on ${host.name}` : 'New project';
  }

  description(host?: Host) {
    if (host?.linux) return `Its sessions run on ${host.name}, as ${host.linux.user}, in its folder there.`;
    if (host) return `Its sessions run in the container on ${host.name}, in its folder there.`;
    return 'Its sessions work in its folder, as if Claude Code were started there.';
  }
}
