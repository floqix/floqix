// A volume or a folder of the host's that Docker creates a container with, as HostConfig.Mounts
// has each: of what kind (Type, such as volume or bind), its name or its path on the host
// (Source), and where it is in the container (Target).
export interface MountSettings {
  Type?: string;
  Source?: string;
  Target: string;
}
