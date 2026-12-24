// A Linux host to set up, as Add a host's form gives it: its address, a hostname or an IP
// address, which also names it in the app, and the port its SSH server listens on.
export interface LinuxHost {
  address: string;
  port: number;
}
