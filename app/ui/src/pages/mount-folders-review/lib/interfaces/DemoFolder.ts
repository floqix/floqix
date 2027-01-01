// A folder on a demo's machine (see DemoMachine), by its absolute path, with a few words on what's
// in it (about), as the folder picker lists it. It may be the whole home folder of the person who
// uses the machine (isHome), or belong to another user there (isAnotherUsers), so that Claude, in
// a container, can read what's in it but not change it.
export interface DemoFolder {
  path: string;
  about: string;
  isHome?: boolean;
  isAnotherUsers?: boolean;
}
