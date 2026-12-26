// A tool call's title, as every handler returns it: the tool's name, then what it acted on
// (detail), and a note after that, such as which lines a read took in. Named for the tool
// call, as ToolTitle is the class that gives it (see toolTitle.ts).
export class ToolCallTitle {
  readonly name: string;
  readonly detail: string | undefined;
  readonly note: string | undefined;

  constructor(name: string, detail?: string, note?: string) {
    this.name = name;
    this.detail = detail;
    this.note = note;
  }
}
