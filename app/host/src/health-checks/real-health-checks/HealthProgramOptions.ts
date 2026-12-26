// What MachineChecks has the health program check (see healthProgram.ts).
export interface HealthProgramOptions {
  // The folders whose disks need room.
  folders: string[];
  // The folders to write a file in.
  writable: string[];
  // Whether to check the memory too.
  memory: boolean;
}
