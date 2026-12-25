import { useState } from 'react';
import { CommandGroups } from '../../lib/commandGroups';
import { DemoCommands } from '../../lib/demoCommands';
import type { DemoCommand } from '../../lib/interfaces/DemoCommand';
import type { MenuProps } from '../../lib/interfaces/MenuProps';
import { DemoTextBox } from '../DemoTextBox';
import { GroupedMenu } from './GroupedMenu';

// Option B: the commands in sections, with the Skills page's skills that aren't
// installed in the session, which taking one installs.
export function GroupedDemo() {
  const [commands, setCommands] = useState([...DemoCommands.ALL, ...DemoCommands.NOT_INSTALLED]);
  const [recent, setRecent] = useState(DemoCommands.RECENT);

  function handlePicked(command: DemoCommand) {
    setRecent((names) => [command.name, ...names.filter((name) => name !== command.name)].slice(0, 3));
    if (command.place !== 'notInstalled') return undefined;
    setCommands((all) => all.map((each) => (each.name === command.name ? { ...each, place: 'session' } : each)));
    return `Installed ${command.name} in this session`;
  }

  return (
    <DemoTextBox
      hint="Type / to see the sections, then letters, such as /dep or /test. Taking a skill under “not installed”, such as deploy-preview, installs it in the session."
      entriesOf={(query) => CommandGroups.entriesOf(commands, recent, query)}
      Menu={(props: MenuProps) => <GroupedMenu {...props} />}
      onPicked={handlePicked}
    />
  );
}
