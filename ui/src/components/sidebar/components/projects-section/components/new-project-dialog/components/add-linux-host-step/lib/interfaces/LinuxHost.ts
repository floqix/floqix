// A Linux computer to set up as a host, as Add a host's form gives it: the address the
// app reaches it at, which also names it in the app, the user Claude runs as there, and
// the port its SSH server answers on.
export interface LinuxHost {
  address: string;
  user: string;
  port: number;
}
