// Another computer, running the app's container, that a project's sessions can run on (a
// host; see Sessions): its name, and its address, where the container listens, as
// host:port, such as 192.168.1.20:7682.
export interface Host {
  id: number;
  name: string;
  address: string;
}
