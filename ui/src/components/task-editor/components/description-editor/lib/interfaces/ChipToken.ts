// The /name being typed at the cursor in a task's description: the text it's in, where its
// slash is and where it ends there, and what's typed after the slash.
export interface ChipToken {
  node: Text;
  start: number;
  end: number;
  query: string;
}
