// A task in the demos: a ticket you write for Claude, as you'd write a Jira issue for a
// teammate, with its title and what to do (description), and where it stands (status):
// to do until Claude starts on it, in progress while Claude works on it, in review once
// Claude has answered, and done when you say so.
export interface DemoTask {
  id: number;
  title: string;
  description: string;
  status: 'todo' | 'in-progress' | 'in-review' | 'done';
}
