import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Parser } from 'marked';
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

test('curls the quotes that its words have, and leaves those of its code', () => {
  // Given
  const file = new MarkdownFile('It\'s "the plan" ("yours").\n\n```sh On the server\'s terminal\necho "it\'s here"\n```');

  // When
  const html = new Parser().parse(file.tokens);

  // Then
  assert.equal(html, '<p>It’s “the plan” (“yours”).</p>\n<pre><code class="language-sh">echo &quot;it&#39;s here&quot;\n</code></pre>\n');
});

test('has what comes before its first heading, then each heading with what is under it', () => {
  // Given
  const { tokens } = new MarkdownFile('All.\n\n## Tasks\n\nWork.\n\n### Status\n');

  // When
  const sections = MarkdownFile.sectionsOf(tokens).map((section) => section.map(({ raw }) => raw.trim()).filter(Boolean));

  // Then
  assert.deepEqual(sections, [['All.'], ['## Tasks', 'Work.'], ['### Status']]);
});
