// The local machine, among the hosts the app has, for the page and the main process alike.
export class LocalMachine {
  // The ID it goes by where each host goes by its own (see Host), as in how each one is (see
  // HostHealths). A host the app has never gets it, as theirs start at 1.
  static readonly ID = 0;

  // What the app calls it, where each host goes by its name.
  static readonly NAME = 'Local machine';
}
