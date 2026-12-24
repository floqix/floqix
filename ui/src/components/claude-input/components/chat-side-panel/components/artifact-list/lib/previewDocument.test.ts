// Tests for making a preview's page ready for its frame (previewDocument.ts). npm test
// runs them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { PreviewDocument } from './previewDocument.ts';

// The policy's tag, as the page gets it, up to where its policy starts.
const POLICY_TAG = '<meta http-equiv="Content-Security-Policy" content="';

test("the policy comes just after the page's doctype", () => {
  // When
  const page = PreviewDocument.withPolicy('<!doctype html>\n<html><body>Pricing</body></html>');

  // Then
  assert.ok(page.startsWith(`<!doctype html>${POLICY_TAG}`));
});

test('the page goes on after the policy as it was', () => {
  // When
  const page = PreviewDocument.withPolicy('<!DOCTYPE html>\n<html><body>Pricing</body></html>');

  // Then
  assert.ok(page.endsWith('">\n<html><body>Pricing</body></html>'));
});

test('a page without a doctype starts with the policy', () => {
  // When
  const page = PreviewDocument.withPolicy('<p>Pricing</p>');

  // Then
  assert.ok(page.startsWith(POLICY_TAG));
});

test('what comes before a doctype stays before it: a byte order mark, spaces and comments', () => {
  // Given
  const before = '﻿\n<!-- A mockup of the pricing page -->\n';

  // When
  const page = PreviewDocument.withPolicy(`${before}<!doctype html><p>Pricing</p>`);

  // Then
  assert.ok(page.startsWith(`${before}<!doctype html>${POLICY_TAG}`));
});

test("a doctype later in the page isn't the page's", () => {
  // When
  const page = PreviewDocument.withPolicy('<p>Pricing</p><!doctype html>');

  // Then
  assert.ok(page.startsWith(POLICY_TAG));
});

test('the policy lets the page load from the web, and nothing from the local machine or the app', () => {
  // When
  const page = PreviewDocument.withPolicy('<p>Pricing</p>');

  // Then
  const policy = page.slice(POLICY_TAG.length, page.indexOf('">'));
  const expected = [
    "default-src 'none'",
    "script-src 'unsafe-inline' 'unsafe-eval' https: data: blob:",
    "style-src 'unsafe-inline' https: data:",
    'img-src https: data: blob:',
    'font-src https: data:',
    'media-src https: data: blob:',
    'connect-src https: wss:',
    'frame-src https: data: blob:',
    "form-action 'none'",
  ].join('; ');
  assert.equal(policy, expected);
});
