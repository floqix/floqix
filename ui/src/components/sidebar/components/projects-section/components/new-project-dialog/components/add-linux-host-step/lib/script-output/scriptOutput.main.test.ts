// Tests for reading what a script on a Linux host prints (scriptOutput.main.ts). npm test
// runs them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { LinuxSetupOutputLine } from '../../../../../../../../../../lib/bridge.ts';
import type { ScriptListener } from '../interfaces/ScriptListener.main.ts';
import { ScriptOutput } from './scriptOutput.main.ts';

// Keeps what it hears of a script's output, in order.
class RecordingScriptListener implements ScriptListener {
  readonly heard: unknown[] = [];

  onLine(line: LinuxSetupOutputLine) {
    this.heard.push(line);
  }

  onDownloaded(part: number) {
    this.heard.push(part);
  }

  onTold(name: string, value: string) {
    this.heard.push({ name, value });
  }
}

test('a command, what it prints and what the script tells the app are each heard as what they are', () => {
  // Given
  const listener = new RecordingScriptListener();
  const output = new ScriptOutput(listener);

  // When
  output.print('floqix$ uname -sm\nLinux x86_64\n\nfloqix: os Ubuntu 24.04\nfloqix: found\n');

  // Then
  const expected = [
    { kind: 'command', text: 'uname -sm' },
    { kind: 'output', text: 'Linux x86_64' },
    { name: 'os', value: 'Ubuntu 24.04' },
    { name: 'found', value: '' },
  ];
  assert.deepEqual(listener.heard, expected);
});

test("curl's progress bar is heard as how much has come, and its other errors as what they say", () => {
  // Given
  const listener = new RecordingScriptListener();
  const output = new ScriptOutput(listener);

  // When
  output.printError('\r##       12.5%\r######## 100.0%\ncurl: (6) Could not resolve host: nodejs.org\n');

  // Then
  assert.deepEqual(listener.heard, [0.125, 1, { kind: 'output', text: 'curl: (6) Could not resolve host: nodejs.org' }]);
});

test("curl's progress bar says nothing while it doesn't know the download's size", () => {
  // Given
  const listener = new RecordingScriptListener();
  const output = new ScriptOutput(listener);

  // When
  output.printError('\r#=#=#                         \r##O#-#                        \r');

  // Then
  assert.deepEqual(listener.heard, []);
});

test('the escape codes that colour a line in a terminal are dropped', () => {
  // Given
  const listener = new RecordingScriptListener();
  const output = new ScriptOutput(listener);

  // When
  output.print('\u001b[32m✔ Claude Code successfully installed!\u001b[0m\n');

  // Then
  assert.deepEqual(listener.heard, [{ kind: 'output', text: '✔ Claude Code successfully installed!' }]);
});

test('what the script told the app is there to ask for, and what it did not is not', () => {
  // Given
  const output = new ScriptOutput();
  output.print('floqix: arch x64\nfloqix: found\n');

  // When
  const told = ['arch', 'found', 'version'].map((name) => output.told(name));

  // Then
  assert.deepEqual(told, ['x64', '', undefined]);
});

test('the last line of its stderr is there once it has exited, though no line break ended it', () => {
  // Given
  const output = new ScriptOutput();
  output.printError("Reading the package\nThe host doesn't have curl.");

  // When
  output.end();

  // Then
  assert.equal(output.lastError(), "The host doesn't have curl.");
});
