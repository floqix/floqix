// The variables of an environment that a program runs in, such as PATH, the value of each by its
// name, as the app sends them in JSON, or as a program is to have them on top of its own.
export interface EnvironmentVariables {
  [name: string]: string;
}
