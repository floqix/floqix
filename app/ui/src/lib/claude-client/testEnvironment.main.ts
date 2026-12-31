// For the tests that start the claude that's installed in an environment of their own, such as
// with a config folder of the test's in place of yours: a child process gets this process's
// environment variables as it starts, so they're changed only while it's started.
export class TestEnvironment {
  // Gives what start gives, which it calls while the environment variables named in variables
  // have the values there, each one that's undefined unset, and puts them back as they were.
  static during<Started>(variables: NodeJS.ProcessEnv, start: () => Started) {
    const before = Object.keys(variables).map((name) => ({ name, value: process.env[name] }));
    for (const [name, value] of Object.entries(variables)) TestEnvironment.set(name, value);
    try {
      return start();
    } finally {
      for (const { name, value } of before) TestEnvironment.set(name, value);
    }
  }

  private static set(name: string, value?: string) {
    if (value === undefined) delete process.env[name];
    else process.env[name] = value;
  }
}
