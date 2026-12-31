// What went wrong in setting a host up, said for the person who ran setup.
export class SetupProblem extends Error {
  // port is already in use on this host, and what to do about it. The other port goes in the
  // app, which looks for the host server on the one it has there.
  static portInUse(port: number) {
    return new SetupProblem(`Port ${port} is already in use on this host. Enter another port in the app, then run the command it shows.`);
  }
}
