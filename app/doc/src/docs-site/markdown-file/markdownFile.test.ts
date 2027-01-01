import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { Token, Tokens } from 'marked';
import { MarkdownFile } from './markdownFile.ts';

function isHeading(token: Token): token is Tokens.Heading {
  return token.type === 'heading';
}

test('gives each heading the anchor that GitHub gives it', () => {
  // Given
  const file = new MarkdownFile("# What's on the page\n\n## Skills, MCP servers, and plugins\n\n## What `sudo` changes\n\n## 2 hosts");

  // When
  const anchors = file.tokens.filter(isHeading).map((heading) => file.anchorOf(heading));

  // Then
  assert.deepEqual(anchors, ['whats-on-the-page', 'skills-mcp-servers-and-plugins', 'what-sudo-changes', '2-hosts']);
});

test('numbers the anchors of headings that say the same', () => {
  // Given
  const file = new MarkdownFile('## Limits\n\n## Limits\n\n## Limits');

  // When
  const anchors = file.tokens.filter(isHeading).map((heading) => file.anchorOf(heading));

  // Then
  assert.deepEqual(anchors, ['limits', 'limits-1', 'limits-2']);
});

test('finds the anchor of a heading in a list, as each step of a guide has', () => {
  // Given
  const file = new MarkdownFile('1. ### Add a host\n\n   Click +.');

  // When
  const found = ['add-a-host', 'add-a-container'].map((anchor) => file.hasAnchor(anchor));

  // Then
  assert.deepEqual(found, [true, false]);
});
