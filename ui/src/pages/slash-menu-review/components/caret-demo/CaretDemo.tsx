import { CommandMatch } from '../../lib/commandMatch';
import { DemoCommands } from '../../lib/demoCommands';
import type { MenuProps } from '../../lib/interfaces/MenuProps';
import { DemoTextBox } from '../DemoTextBox';
import { CaretMenu } from './CaretMenu';

// Option C: a narrow menu at the slash, as an editor's completions open at the cursor,
// with the picked command's details beside it.
export function CaretDemo() {
  return (
    <DemoTextBox
      hint="Type some words, then / after a space, such as “fix the login bug /wr”. The menu opens where the slash is, and the card beside it tells about the command picked."
      entriesOf={(query) => CommandMatch.entriesOf(DemoCommands.ALL, query)}
      Menu={(props: MenuProps) => <CaretMenu {...props} />}
    />
  );
}
