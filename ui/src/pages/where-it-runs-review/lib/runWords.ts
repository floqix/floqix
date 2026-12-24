// The words every demo uses for the three ways a project's sessions run, so the options
// differ in how they show the ways, not in what they say of them: in Floqix, on this
// computer, where its sessions stop when you close it; in the app's container, where they
// keep running and Claude sees only the container; and on a host, another computer the
// host server runs on, where they keep running and Claude can use the whole computer.
export class RunWords {
  // The names of the three ways, as headings and tiles give them.
  static readonly IN_FLOQIX = 'In Floqix';
  static readonly IN_A_CONTAINER = 'In a container';
  static readonly ON_A_HOST = 'On a host';

  // What each way means for your sessions and for what Claude can reach, a phrase each,
  // with no full stop, as each shows in a list or after a heading.
  static readonly STOPS = 'Stops when you close Floqix';
  static readonly KEEPS_RUNNING = 'Keeps running when you close Floqix';
  static readonly ISOLATED = 'Claude sees only the container';
  static readonly FULL_ACCESS = 'Claude can use the whole computer';
  static readonly FULL_ACCESS_HERE = 'Claude can use this computer';

  // The same, cut down to a tag's few words.
  static readonly STOPS_TAG = 'Stops with Floqix';
  static readonly KEEPS_RUNNING_TAG = 'Keeps running';
  static readonly ISOLATED_TAG = 'Isolated';
  static readonly FULL_ACCESS_TAG = 'Full access';

  // What each way needs, and where it reaches.
  static readonly THIS_COMPUTER_NOTE = 'A folder here, picked with Browse…';
  static readonly CONTAINER_SETUP = 'Docker, on this computer or another';
  static readonly HOST_SETUP = 'Another computer you reach over SSH';

  // What a row says of a container or a host the app already knows.
  static readonly CONTAINER_HERE = "The app's container on this computer";
  static readonly CONTAINER_THERE = "The app's container there, in /workspace";
  static readonly HOST_THERE = 'A folder there, over SSH';

  // What comes after a pick, which the demos stand in for: the name, with a folder on
  // this computer or a host, and the steps that add a container or a host.
  static readonly NEXT_ON_THIS_COMPUTER = "Next: the project's name and its folder here, as now.";
  static readonly NEXT_IN_CONTAINER = "Next: the project's name. Its sessions work in /workspace, as now.";
  static readonly NEXT_ON_HOST = "Next: the project's name and the folder's full path on the host.";
  static readonly NEXT_ADD_CONTAINER = "Next: Add a container's Existing container and New container, as now.";
  static readonly NEXT_ADD_HOST = 'Next: the SSH address you already use, such as me@build-box, which the app checks it can sign in to.';

  // What a row of a container or a host the app knows says of it, by its kind and name.
  static placeNote(kind: 'container' | 'host', name: string) {
    if (kind === 'host') return RunWords.HOST_THERE;
    return name === 'localhost' ? RunWords.CONTAINER_HERE : RunWords.CONTAINER_THERE;
  }

  // What comes after picking a container or a host the app knows, by its kind.
  static nextOn(kind: 'container' | 'host') {
    return kind === 'host' ? RunWords.NEXT_ON_HOST : RunWords.NEXT_IN_CONTAINER;
  }
}
