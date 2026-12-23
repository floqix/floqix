// Another computer, running the app's container, that a project's sessions can run on (a
// host; see Sessions): its name, and its address, its IP address, such as 192.168.1.20,
// or its name on the network. New project's Add a container (AddHostStep) names a host by
// its address, and keeps how the app reaches it (reach): localhost, for the app's container
// on this computer, or a line with the user to sign in as, the host's address and port, and
// its SSH key (see HostLine), which the app wrote as it paired with the host, or an older
// host's snippet printed. A host added before the app kept it has none.
export interface Host {
  id: number;
  name: string;
  address: string;
  reach?: string;
}
