// The /name being typed at the cursor in option C's description: the text it's in, where
// its slash is and where it ends, and what's typed after the slash.
export interface ChipToken {
  node: Text;
  start: number;
  end: number;
  query: string;
}
