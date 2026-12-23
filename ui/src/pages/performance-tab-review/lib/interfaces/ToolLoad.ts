// What a tool's command takes from the computer while it runs, in the demos' made-up chat:
// how busy it keeps it, as a share of all its cores, in percent (cpu), the memory it holds,
// in bytes (memory), and the processes it starts, each with its name, what it was started
// for (detail), such as "npm test", and its share of the CPU and memory (share).
export interface ToolLoad {
  cpu: number;
  memory: number;
  processes: { name: string; detail: string; share: number }[];
}
