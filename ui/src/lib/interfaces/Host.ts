// A machine that a project's sessions can run on (see Sessions): its name, and its
// address, its IP address, such as 192.168.1.20, or its name on the network. It is one of
// two kinds. Most run the app's container, which New project's Add a container
// (AddHostStep) names by its address, keeping how the app reaches it (reach): localhost,
// for the app's container on the local machine, or a line with the user to sign in as,
// the host's address and port, and its SSH key (see HostLine), which the app wrote as it
// paired with the host, or an older host's snippet printed. A host added before the app
// kept it has none. The other kind is an SSH host, a Linux machine where Claude runs
// directly, as its user, which New project's Add a host (AddLinuxHostStep) sets up: it
// has linux, the user Claude runs as there and the port its SSH server answers on, and no
// reach yet, as the app can't connect to one until the real setup over SSH is built.
export interface Host {
  id: number;
  name: string;
  address: string;
  reach?: string;
  linux?: { user: string; port: number };
}
