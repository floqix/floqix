// What a check of the app's source, such as check-colors.ts, prints once it's done: that it
// passed, or each problem it found, for which it ends the script as failed.
export class CheckReport {
  // Reports the problems that the check called name found, with advice on how to fix them,
  // or passed, what holds when there are none.
  static end(name: string, problems: string[], { advice, passed }: { advice: string; passed: string }) {
    if (problems.length) {
      console.error(`${name}: ${problems.length} ${problems.length === 1 ? 'problem' : 'problems'}. ${advice}`);
      for (const problem of problems) console.error(`  ${problem}`);
      process.exit(1);
    }
    console.log(`${name}: ${passed}`);
  }
}
