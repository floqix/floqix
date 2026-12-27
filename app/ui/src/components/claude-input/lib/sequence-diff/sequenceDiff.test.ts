// Tests for what differs between two lists (sequenceDiff.ts). npm test runs them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { SequenceDiff } from './sequenceDiff.ts';

// The changes from before to after, each list given by its items, one to a letter.
function changes(before: string, after: string, mostEdits = 100) {
  return SequenceDiff.changes([...before], [...after], mostEdits);
}

// How many letters the two keep, worked out the slow way: the longest list of letters that both
// have, in order.
function mostKept(before: string, after: string): number {
  const rows = Array.from({ length: before.length + 1 }, () => new Array<number>(after.length + 1).fill(0));
  for (const at of [...before].map((_, index) => index).reverse()) {
    for (const newAt of [...after].map((_, index) => index).reverse()) {
      rows[at][newAt] = before[at] === after[newAt] ? rows[at + 1][newAt + 1] + 1 : Math.max(rows[at + 1][newAt], rows[at][newAt + 1]);
    }
  }
  return rows[0][0];
}

// Lists of up to nine of three letters, which have many in common, the same ones in every run.
function sampleLists(count: number) {
  return Array.from({ length: count }, (_, index) => (index * 7919 + 13).toString(3).replaceAll('0', 'a').replaceAll('1', 'b').replaceAll('2', 'c').slice(-(index % 10)));
}

test('two lists that are the same have no changes', () => {
  // Given
  const list = 'abc';

  // When
  const found = changes(list, list);

  // Then
  assert.deepEqual(found, []);
});

test('each place where they differ is a change, with what was there and what is there now', () => {
  // Given
  const before = 'abcdefg';

  // When
  const found = changes(before, 'aXcdYZg');

  // Then
  const expected = [
    { start: 1, end: 2, newStart: 1, newEnd: 2 },
    { start: 4, end: 6, newStart: 4, newEnd: 6 },
  ];
  assert.deepEqual(found, expected);
});

test('what was only put in, or only taken out, has nothing on the other side', () => {
  // Given
  const before = 'abcd';

  // When
  const found = changes(before, 'aXbd');

  // Then
  const expected = [
    { start: 1, end: 1, newStart: 1, newEnd: 2 },
    { start: 2, end: 3, newStart: 3, newEnd: 3 },
  ];
  assert.deepEqual(found, expected);
});

test('an empty list and one with something in it differ in all of it', () => {
  // Given
  const nothing = '';

  // When
  const found = [changes(nothing, 'ab'), changes('ab', nothing)];

  // Then
  assert.deepEqual(found, [[{ start: 0, end: 0, newStart: 0, newEnd: 2 }], [{ start: 0, end: 2, newStart: 0, newEnd: 0 }]]);
});

test('lists too unlike to match up are one change, but for what they start and end with', () => {
  // Given
  const before = 'aXbcdefZ';

  // When
  const found = changes(before, 'afedcbZ', 3);

  // Then
  assert.deepEqual(found, [{ start: 1, end: 7, newStart: 1, newEnd: 6 }]);
});

test('no list is taken apart more than it has to be, and the changes always make the one into the other', () => {
  // Given
  const lists = sampleLists(60);
  const pairs = lists.flatMap((before) => lists.map((after) => ({ before, after })));

  // When
  const wrong = pairs.filter(({ before, after }) => {
    const found = changes(before, after);
    const made = found.reduceRight((text, change) => text.slice(0, change.start) + after.slice(change.newStart, change.newEnd) + text.slice(change.end), before);
    const taken = found.reduce((sum, change) => sum + change.end - change.start, 0);
    return made !== after || before.length - taken !== mostKept(before, after);
  });

  // Then
  assert.deepEqual(wrong, []);
});
