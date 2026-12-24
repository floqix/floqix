// The local machine that the demos' simulated session runs on.
export class SimulatedMachine {
  static readonly MB = 1024 ** 2;
  static readonly GB = 1024 ** 3;

  static readonly CORES = 12;
  static readonly MEMORY = 32 * SimulatedMachine.GB;

  // So many of its cores kept busy (cores), as a share of them all, in percent.
  static shareOf(cores: number) {
    return (100 * cores) / SimulatedMachine.CORES;
  }

  // And back: how many cores a share of them all (percent) comes to.
  static coresIn(percent: number) {
    return (percent / 100) * SimulatedMachine.CORES;
  }
}
