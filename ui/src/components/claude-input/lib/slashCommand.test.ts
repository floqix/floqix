// Tests for telling a slash command from a message to the agent (slashCommand.ts). npm
// test runs them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { SlashCommand } from './slashCommand.ts';

test('a slash command runs on its own or with words after it', () => {
  for (const text of ['/compact', '/rename Garden notes', '/plugin:review 12', '  /compact\n']) {
    assert.equal(SlashCommand.matches(text), true, text);
  }
});

test('a path, or a message that only mentions a command, is said to the agent', () => {
  for (const text of ['/etc/hosts', 'Run /compact once this is done', '/', '']) {
    assert.equal(SlashCommand.matches(text), false, text);
  }
});
