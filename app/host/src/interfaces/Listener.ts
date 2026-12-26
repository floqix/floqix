// Where a process's events go, such as a connection: each as text of one or more whole
// lines, each with its line break.
export interface Listener {
  send(text: string): void;
}
