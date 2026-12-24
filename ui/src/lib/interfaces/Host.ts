// A host, a machine that a project's sessions can run on (see Sessions): its name, and its
// address, a hostname or an IP address, such as 192.168.1.20. It is one of two kinds. Most
// run the app's container, which New project's Add a container (AddHostStep) names by its
// address, keeping how the app reaches it (reach): localhost, for the app's container on
// the local machine, or a line with the user to log in as, the host's address and port,
// and its host key (see HostLine), which the app wrote as it paired with the host, or an
// older version's command printed. A host added before the app kept it has none. The other
// kind is an SSH host, a Linux host where Claude runs directly, as one of its users, which
// New project's Add a host (AddLinuxHostStep) sets up: its reach has the app's own user
// there, floqix, and it has linux, the user Claude runs as and the port its SSH server
// listens on. One added before the app could set one up has linux alone, until it's added
// again.
export interface Host {
  id: number;
  name: string;
  address: string;
  reach?: string;
  linux?: { user: string; port: number };
}
