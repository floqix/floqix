// A Linux distribution that the check of an SSH host runs on: its image, and the command that
// installs what a host has.
export interface Distribution {
  image: string;
  install: string;
}
