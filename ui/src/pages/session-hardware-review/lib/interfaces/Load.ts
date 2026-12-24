// How much of the system something takes at one moment: its CPU, as a share of all the
// system's cores together, in percent, as Task Manager counts it, and the memory it
// holds, in bytes.
export interface Load {
  cpu: number;
  memory: number;
}
