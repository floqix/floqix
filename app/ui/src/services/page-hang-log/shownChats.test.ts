// Tests for how much there is in each chat, for the hang log (shownChats.ts). npm test runs them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { ShownChats } from './shownChats.ts';

// Steps of Claude's own (steps), and of the subagent that the first of them started (subagentSteps).
function steps(own: number, subagent: number) {
  return [
    ...Array.from({ length: own }, (_, index) => ({ id: `own-${index}`, type: 'tool' })),
    ...Array.from({ length: subagent }, (_, index) => ({ id: `subagent-${index}`, type: 'tool', parent: 'own-0' })),
  ];
}

const MESSAGES = [{ role: 'user', text: 'Water the beds' }, { role: 'claude', text: 'Done', steps: steps(3, 2) }];

test("counts a chat's messages and steps, those of the turn under way apart", () => {
  // Given
  const chats = new ShownChats();
  chats.shows(349, { messages: [...MESSAGES, { role: 'claude', text: 'Done too', steps: steps(1, 0) }], turn: steps(8, 1_933) });

  // When
  const size = chats.sizeOf(349);

  // Then
  assert.deepEqual(size, { messages: 3, steps: 4, subagentSteps: 2, turn: { steps: 8, subagentSteps: 1_933 } });
});

test('a chat where Claude is not working has no turn', () => {
  // Given
  const chats = new ShownChats();
  chats.shows(349, { messages: MESSAGES });

  // When
  const size = chats.sizeOf(349);

  // Then
  assert.deepEqual(size, { messages: 2, steps: 3, subagentSteps: 2 });
});

test('a chat that has gone from the page has no size', () => {
  // Given
  const chats = new ShownChats();
  chats.shows(349, { messages: MESSAGES });

  // When
  chats.remove(349);

  // Then
  assert.equal(chats.sizeOf(349), undefined);
});
