// One thing that a check (check.ts and checkSshHost.ts, beside this file) checks.
export class CheckStep {
  // Runs it (run), and says how it went, by its name.
  static async run(name: string, run: () => unknown) {
    const started = Date.now();
    try {
      await run();
    } catch (error) {
      console.log(`✖ ${name}`);
      throw error;
    }
    console.log(`✔ ${name} (${((Date.now() - started) / 1000).toFixed(1)}s)`);
  }
}
