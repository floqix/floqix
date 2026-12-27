// Tests for how a commit's message is read into its title and the blocks of its body
// (commitMessage.ts). npm test runs them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { CommitMessage } from './commitMessage.ts';
import { ListBlock } from './listBlock.ts';
import { ParagraphBlock } from './paragraphBlock.ts';
import { TrailersBlock } from './trailersBlock.ts';

test("the title is the message's first line", () => {
  // Given
  const message = 'Send people back where they were\n\nSigning in landed them at home.';

  // When
  const title = CommitMessage.title(message);

  // Then
  assert.equal(title, 'Send people back where they were');
});

test('the body is what comes after the title, without the blank lines around it', () => {
  // Given
  const message = 'Send people back where they were\r\n\r\nSigning in landed them\r\nat home.\n';

  // When
  const body = CommitMessage.body(message);

  // Then
  assert.equal(body, 'Signing in landed them\nat home.');
});

test('a message that is only its title has no body', () => {
  // Given
  const message = 'Remove an import the redirect no longer uses';

  // When
  const body = CommitMessage.body(message);

  // Then
  assert.equal(body, '');
});

test("a paragraph's lines, wrapped at 72 characters, are joined", () => {
  // Given
  const body = 'Signing in always landed people on the home page, as the sign-in page\nwas opened without the address they came from.';

  // When
  const blocks = CommitMessage.blocks(body);

  // Then
  assert.deepEqual(blocks, [
    new ParagraphBlock('Signing in always landed people on the home page, as the sign-in page was opened without the address they came from.'),
  ]);
});

test('a blank line parts two paragraphs', () => {
  // Given
  const body = 'The redirect had nowhere to go.\n\nIt now follows ?next=.';

  // When
  const blocks = CommitMessage.blocks(body);

  // Then
  assert.deepEqual(blocks, [
    new ParagraphBlock('The redirect had nowhere to go.'),
    new ParagraphBlock('It now follows ?next=.'),
  ]);
});

test("a list's items stay apart, each item's lines joined", () => {
  // Given
  const body = "- the form's fields are kept, under\n  the form's address;\n- then forgotten.";

  // When
  const blocks = CommitMessage.blocks(body);

  // Then
  assert.deepEqual(blocks, [new ListBlock(["the form's fields are kept, under the form's address;", 'then forgotten.'])]);
});

test('numbered lines make a list too', () => {
  // Given
  const body = '1. Read the address\n2) Follow it';

  // When
  const blocks = CommitMessage.blocks(body);

  // Then
  assert.deepEqual(blocks, [new ListBlock(['Read the address', 'Follow it'])]);
});

test('a line right before a list stays a paragraph of its own', () => {
  // Given
  const body = 'Now, when a save is turned away:\n- the fields are kept;\n- the form fills itself in.';

  // When
  const blocks = CommitMessage.blocks(body);

  // Then
  assert.deepEqual(blocks, [
    new ParagraphBlock('Now, when a save is turned away:'),
    new ListBlock(['the fields are kept;', 'the form fills itself in.']),
  ]);
});

test('the trailers at the end stay a line each', () => {
  // Given
  const body = 'Co-Authored-By: Claude <noreply@anthropic.com>\nSigned-off-by: Someone <someone@example.com>';

  // When
  const blocks = CommitMessage.blocks(body);

  // Then
  assert.deepEqual(blocks, [new TrailersBlock(['Co-Authored-By: Claude <noreply@anthropic.com>', 'Signed-off-by: Someone <someone@example.com>'])]);
});

test("a paragraph that starts as a trailer would is still a paragraph, its lines joined", () => {
  // Given
  const body = 'Note: the review asked for this, as the redirect\nalone brought people back to an empty form.';

  // When
  const blocks = CommitMessage.blocks(body);

  // Then
  assert.deepEqual(blocks, [new ParagraphBlock('Note: the review asked for this, as the redirect alone brought people back to an empty form.')]);
});
