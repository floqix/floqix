// A task in one of the review's demos: its number (id), its name, what Claude is to do
// (description), and the project it's for, by its number, or null for none, which
// leaves it for a session under Sessions.
export interface DemoTask {
  id: number;
  name: string;
  description: string;
  projectId: number | null;
}
