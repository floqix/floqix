import { SampleProjects } from './sampleProjects';

// What the demos' popups say at their top, as the app's say it: New project's title and
// the line under it, on this computer or in the container on a host, and Add a
// container's (see NewProjectDialog and AddHostDialog).
export class PopupWords {
  static readonly ADD_CONTAINER_TITLE = 'Add a container';
  static readonly ADD_CONTAINER_DESCRIPTION = "The app's container, on this computer or another, for your projects' sessions.";

  // New project's title, on this computer, or in the container on the host named hostName.
  static newProjectTitle(hostName: string | undefined) {
    return hostName ? `New project on ${hostName}` : 'New project';
  }

  // The line under New project's title, on this computer, or in the container on the host
  // named hostName.
  static newProjectDescription(hostName: string | undefined) {
    if (hostName) return `Its sessions run in the container on ${hostName}, in ${SampleProjects.CONTAINER_FOLDER}.`;
    return 'Its sessions work in its folder, as if Claude Code were started there.';
  }
}
