import { CommandMatch } from '../../lib/commandMatch';
import { DemoCommands } from '../../lib/demoCommands';
import type { MenuProps } from '../../lib/interfaces/MenuProps';
import { DemoTextBox } from '../DemoTextBox';
import { FlatMenu } from '../flat-list-demo/FlatMenu';
import { CommandHighlight } from './CommandHighlight';

// Option D: option A's list, and in the box, the command that starts the message is
// highlighted, with what it takes after its name in grey until you type it.
export function HighlightDemo() {
  return (
    <DemoTextBox
      hint="Take a command that takes something after its name, such as /write-tests or /rename, with Tab. It's highlighted, and the grey words say what to type next."
      entriesOf={(query) => CommandMatch.entriesOf(DemoCommands.ALL, query)}
      Menu={(props: MenuProps) => <FlatMenu {...props} />}
      Overlay={CommandHighlight}
    />
  );
}
