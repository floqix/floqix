// The environment variables that claude's settings files set, each by its name, as claude
// reports them in JSON (see SettingsReply), unknown until the code that reads one has
// checked what it is.
export interface SettingsEnvironment {
  [name: string]: unknown;
}
