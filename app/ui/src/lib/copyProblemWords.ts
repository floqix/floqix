// That Claude doesn't have one of your skills or plugins in a container or on an SSH host, as Floqix
// can't copy it there (see CopyProblems), in words, which the Skills page and a project's page share. The
// tests run it in Node, which finds our files by their paths, with .ts.
export class CopyProblemWords {
  // The words for what can't be copied for the reason why, on the host called host, or on any.
  static inWords(why: string, host = 'containers and SSH hosts') {
    return `Floqix can't copy it to ${host}, so Claude doesn't have it there. ${why}`;
  }
}
