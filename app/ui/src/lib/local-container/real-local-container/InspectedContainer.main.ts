// The parts of what docker container inspect says of a container that the app reads: its status,
// such as running or exited, and what it has mounted, each where it goes in the container
// (Destination), and for a folder of the local machine's, its path there (Source).
export interface InspectedContainer {
  State: { Status: string };
  Mounts: { Destination: string; Source?: string }[];
}
