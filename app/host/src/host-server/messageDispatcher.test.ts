import assert from 'node:assert/strict';
import { test } from 'node:test';
import { MockClaudeCli } from '../claude-cli/mock-claude-cli/mockClaudeCli.ts';
import { EventBus } from '../event-bus/eventBus.ts';
import { MessageDispatcher } from './messageDispatcher.ts';
import { Processes } from './processes/processes.ts';
import { TempFolder } from '../test-helpers/tempFolder.ts';
import { Wait } from '../test-helpers/wait.ts';

test('has each message that comes in written to the claude it’s for', async (t) => {
  // Given
  const eventBus = new EventBus();
  const processes = new Processes({ dataDir: TempFolder.make(), claude: new MockClaudeCli(), eventBus });
  t.after(() => processes.shutdown(2000));
  new MessageDispatcher(processes, eventBus);
  for (const name of ['first', 'second']) processes.start(name, [], TempFolder.make(), { send: () => {} });

  // When
  // The mock claude exits with the code that a message says (see mockClaudeProgram.ts).
  processes.receiveMessage('first', 1, 'exit 3\n');
  processes.receiveMessage('second', 1, 'exit 4\n');
  await Wait.until(() => processes.list().every(({ running }) => !running));

  // Then
  const codes = processes.list().map(({ process, exit }) => [process, exit?.code]);
  assert.deepEqual(codes, [['first', 3], ['second', 4]]);
});
