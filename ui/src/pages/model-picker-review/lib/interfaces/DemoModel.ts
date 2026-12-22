// A model as the demos offer it, as claude lists it in its answer to the initialize
// request: the name claude's --model takes (value), its name for people (name), the name
// a button shows for what it runs (runs, which for Default is the model Claude Code's
// settings choose), what it's for (description), and the effort levels it has, by the
// names claude's --effort takes, none for a model without them.
export interface DemoModel {
  value: string;
  name: string;
  runs: string;
  description: string;
  levels: string[];
}
