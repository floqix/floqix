import { CommandMatch } from '../../lib/commandMatch';
import { DemoCommands } from '../../lib/demoCommands';
import type { MenuProps } from '../../lib/interfaces/MenuProps';
import { DemoTextBox } from '../DemoTextBox';
import { FlatMenu } from './FlatMenu';

// Option A: one list, as Claude Code's own menu has it.
export function FlatListDemo() {
  return (
    <DemoTextBox
      hint="Type / and then letters, such as /co, /adddir, /cost or /pr. Try Tab, Enter and Escape, and a path such as /etc/hosts."
      entriesOf={(query) => CommandMatch.entriesOf(DemoCommands.ALL, query)}
      Menu={(props: MenuProps) => <FlatMenu {...props} />}
    />
  );
}
