// A system that the command that starts the app's container on a remote host is written for
// (see ContainerCommand): Linux (LinuxSystem), where it installs Docker first if it isn't there,
// or macOS and Windows (DesktopSystem), which take one command between them, with Docker
// Desktop running. CommandSystems has them all. Node runs it too, for the tests, and finds our
// files by their paths, with .ts.
export abstract class CommandSystem {
  // The value of the chip that picks it, such as linux.
  abstract readonly text: string;
  // What the chip that picks it says, as the system is called there, such as Linux.
  abstract readonly label: string;

  // The command there, which pipes the pairing code (code) to setUp, the docker run that sets
  // the container up.
  abstract command(setUp: string, code: string): string;
}
