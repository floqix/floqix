// A copy of the app, as far as how it can install a version in place of itself goes (see
// UpdaterKinds): the system it runs on, by Node's name for it, such as win32; whether it's
// installed, as a copy run from source isn't; the file an AppImage runs from, left out for
// any other copy; and what electron-builder's package-type file says it was installed from,
// such as deb, left out when it has none.
export interface AppCopy {
  system: string;
  packaged: boolean;
  appImage?: string;
  packageType?: string;
}
