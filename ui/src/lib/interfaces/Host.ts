// Another computer, running the app's container, that a project's sessions can run on (a
// host; see Sessions): its name, and its address, its IP address, such as 192.168.1.20,
// or its name on the network. The Add a host popup (AddHostDialog) names a host by its
// address.
export interface Host {
  id: number;
  name: string;
  address: string;
}
