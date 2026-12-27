// The variables of a program's environment, each value by its name, such as the one claude
// runs in, or what a test adds to the host server's.
export interface Environment {
  [name: string]: string;
}
