// The host server's own environment, as the programs it starts get it: without NODE_OPTIONS,
// which is for the server, as Node runs it. The claude that Anthropic's package installs isn't
// Node, but reads it all the same, and given an option it doesn't know, exits at once (see the
// app's claudeCommand.main.ts).
export class ServerEnvironment {
  static forPrograms(): NodeJS.ProcessEnv {
    return Object.fromEntries(Object.entries(process.env).filter(([name]) => name.toUpperCase() !== 'NODE_OPTIONS'));
  }
}
