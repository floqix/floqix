// Tests for what a terminal shows of what a program prints (terminalText.ts). They change
// nothing, so they run anywhere, with npm test.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { TerminalText } from './terminalText.ts';

test('the last line is what a program left there, without its colours', () => {
  // Given
  const printed = 'Downloading…\r\n##    20%\r##### 100%\r\n\u001b[31mFloqix: No room.\u001b[0m\r\n\r\n';

  // When
  const line = TerminalText.lastLine(printed);

  // Then
  assert.equal(line, 'Floqix: No room.');
});

test('a line that was written over shows as it was last', () => {
  // Given
  const printed = 'Started\r\n##    20%\r##### 100%\r\n';

  // When
  const line = TerminalText.lastLine(printed);

  // Then
  assert.equal(line, '##### 100%');
});
