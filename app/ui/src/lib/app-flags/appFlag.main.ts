// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: a flag of the app's own (see AppFlags), which the app is started with or without,
// such as --hidden, and which can have a value, such as --app-version=1.3.0.
export class AppFlag {
  private readonly name: string;
  private readonly args: string[];

  // The flag called name, without its dashes, among args, what the app was started with.
  constructor(name: string, args = process.argv) {
    this.name = name;
    this.args = args;
  }

  // Whether the app was started with it, whatever its value.
  isGiven() {
    return this.given() !== undefined;
  }

  // Its value, or '' when it has none, or isn't given.
  value() {
    return this.given()?.slice(`--${this.name}=`.length) ?? '';
  }

  // The flag as it's given, the last time when it is more than once.
  private given() {
    return this.args.findLast((arg) => arg === `--${this.name}` || arg.startsWith(`--${this.name}=`));
  }
}
