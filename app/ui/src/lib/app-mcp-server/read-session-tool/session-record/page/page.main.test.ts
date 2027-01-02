// Tests for a page of what Claude reads of a session (page.main.ts). npm test runs them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Page } from './page.main.ts';
import type { PageItem } from '../PageItem.main.ts';

// Items numbered from 1, each with so many characters of text (sizes).
function items(...sizes: number[]) {
  return sizes.map((size, index) => ({ number: index + 1, shown: { text: 'x'.repeat(size) } }));
}

// The numbers of the items on a page, of all of them (all).
function numbersOn(page: Page, all: PageItem[]) {
  return all.filter((item) => page.shown.includes(item.shown)).map((item) => item.number);
}

test('what fits on one page is all on it, with nothing left out', () => {
  // Given
  const all = items(100, 100);

  // When
  const page = new Page(all);

  // Then
  assert.deepEqual({ numbers: numbersOn(page, all), leftOut: page.leftOut('turns') }, { numbers: [1, 2], leftOut: {} });
});

test('of more than fits, a page has the last, and says how many come before them and how to read those', () => {
  // Given
  const all = items(7000, 7000, 7000, 7000);

  // When
  const page = new Page(all);

  // Then
  assert.deepEqual({ numbers: numbersOn(page, all), leftOut: page.leftOut('turns') }, { numbers: [3, 4], leftOut: { leftOut: { turns: 2, readWith: { before: 3 } } } });
});

test('the page before has the ones just before it, and its other arguments go with how to read on', () => {
  // Given
  const all = items(7000, 7000, 7000, 7000, 7000);

  // When
  const page = new Page(all, 4);

  // Then
  assert.deepEqual(
    { numbers: numbersOn(page, all), leftOut: page.leftOut('steps', { turn: 9 }) },
    { numbers: [2, 3], leftOut: { leftOut: { steps: 1, readWith: { turn: 9, before: 2 } } } },
  );
});

test('one that is bigger than a page has a page of its own', () => {
  // Given
  const all = items(100, 2 * Page.SIZE);

  // When
  const page = new Page(all);

  // Then
  assert.deepEqual({ numbers: numbersOn(page, all), leftOut: page.leftOut('turns') }, { numbers: [2], leftOut: { leftOut: { turns: 1, readWith: { before: 2 } } } });
});

test('there is nothing on a page of nothing, or before the first', () => {
  // Given
  const all = items(100);

  // When
  const pages = [new Page([]), new Page(all, 1)];

  // Then
  assert.deepEqual(
    pages.map((page) => ({ shown: page.shown, leftOut: page.leftOut('turns') })),
    [
      { shown: [], leftOut: {} },
      { shown: [], leftOut: {} },
    ],
  );
});
