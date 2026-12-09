// A step's title, as { name, detail, note }: the tool's name, then what it acted on
// (detail), and a note after that, such as which lines a read took in. Named for the
// tool call, as ToolTitle is the class that gives it (see toolTitle.ts).
export interface ToolCallTitle {
  name: string;
  detail?: string;
  note?: string;
}
