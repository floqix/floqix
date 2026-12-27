// Tests for how the Tasks page's table shares out its width among its columns, and what a
// drag of an edge between two column headers chooses (columnLayout.ts). npm test runs them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { TaskColumns } from '../../../../lib/task-columns/taskColumns.ts';
import { ColumnLayout } from './columnLayout.ts';

// Every column's width in layout.
const widthsIn = (layout: ColumnLayout) => Object.fromEntries(TaskColumns.ALL.map((column) => [column.key, layout.widthOf(column)]));

test('each column has a default width of its own, and the names take what the others leave', () => {
  // Given
  const table = 720;

  // When
  const layout = ColumnLayout.fitting(table, {});

  // Then
  assert.deepEqual(widthsIn(layout), { id: 48, name: 236, project: 96, status: 100, priority: 96, session: 80 });
});

test('in a table narrower than 42rem, ID is hidden', () => {
  // Given
  const table = 671.5;

  // When
  const layout = ColumnLayout.fitting(table, {});

  // Then
  assert.deepEqual(widthsIn(layout), { id: 0, name: 235, project: 96, status: 100, priority: 96, session: 80 });
});

test('in a table narrower than 40rem, Status and Priority default to room for their icons alone', () => {
  // Given
  const table = 639.5;

  // When
  const layout = ColumnLayout.fitting(table, {});

  // Then
  assert.deepEqual(widthsIn(layout), { id: 0, name: 267, project: 96, status: 64, priority: 68, session: 80 });
});

test('in a table narrower than 30rem, Priority is hidden', () => {
  // Given
  const table = 479.5;

  // When
  const layout = ColumnLayout.fitting(table, {});

  // Then
  assert.deepEqual(widthsIn(layout), { id: 0, name: 175, project: 96, status: 64, priority: 0, session: 80 });
});

test("in a table narrower than 28rem, Project defaults to room for a project's name without its folder", () => {
  // Given
  const table = 374;

  // When
  const layout = ColumnLayout.fitting(table, {});

  // Then
  assert.deepEqual(widthsIn(layout), { id: 0, name: 90, project: 76, status: 64, priority: 0, session: 80 });
});

test("a column is as wide as you chose, but for one that's hidden", () => {
  // Given
  const chosen = { id: 90, project: 110, status: 76 };

  // When
  const layout = ColumnLayout.fitting(600, chosen);

  // Then
  assert.deepEqual(widthsIn(layout), { id: 0, name: 202, project: 110, status: 76, priority: 68, session: 80 });
});

test('when the widths chosen leave the names under 200px, the columns nearest them give up width first', () => {
  // Given
  const chosen = { project: 200, status: 130 };

  // When
  const layout = ColumnLayout.fitting(600, chosen);

  // Then
  assert.deepEqual(widthsIn(layout), { id: 0, name: 200, project: 68, status: 120, priority: 68, session: 80 });
});

test('in a table too narrow for that, the widths chosen leave the names what the defaults would', () => {
  // Given
  const chosen = { project: 150 };

  // When
  const layout = ColumnLayout.fitting(374, chosen);

  // Then
  assert.deepEqual(widthsIn(layout), { id: 0, name: 90, project: 76, status: 64, priority: 0, session: 80 });
});

test('a width chosen past its column\'s widest is its widest', () => {
  // Given
  const chosen = { id: 300, status: 300, priority: 300, session: 300 };

  // When
  const layout = ColumnLayout.fitting(1400, chosen);

  // Then
  assert.deepEqual(widthsIn(layout), { id: 80, name: 820, project: 96, status: 132, priority: 128, session: 80 });
});

test('an edge dragged to the right widens its column into the next one', () => {
  // Given
  const layout = ColumnLayout.fitting(720, {});

  // When
  const chosen = layout.dragged(TaskColumns.PROJECT, 116);

  // Then
  assert.deepEqual(chosen, { project: 116, status: 80 });
});

test('once the next column is at its narrowest, the one after it makes room', () => {
  // Given
  const layout = ColumnLayout.fitting(720, {});

  // When
  const chosen = layout.dragged(TaskColumns.PROJECT, 146);

  // Then
  assert.deepEqual(chosen, { project: 146, status: 64, priority: 82 });
});

test('when no column after the edge can make room, the names do', () => {
  // Given
  const layout = ColumnLayout.fitting(600, {});

  // When
  const chosen = layout.dragged(TaskColumns.PROJECT, 120);

  // Then
  assert.deepEqual(chosen, { project: 120 });
});

test('however far an edge is dragged to the right, the names keep 200px', () => {
  // Given
  const layout = ColumnLayout.fitting(600, {});

  // When
  const chosen = layout.dragged(TaskColumns.PROJECT, 5000);

  // Then
  assert.deepEqual(chosen, { project: 124 });
});

test('a column of short words goes no wider than its widest, however far its edge is dragged', () => {
  // Given
  const layout = ColumnLayout.fitting(1000, {});

  // When
  const chosen = layout.dragged(TaskColumns.STATUS, 5000);

  // Then
  assert.deepEqual(chosen, { status: 132, priority: 68 });
});

test('Project goes no wider than 320px, however far its edge is dragged', () => {
  // Given
  const layout = ColumnLayout.fitting(1000, {});

  // When
  const chosen = layout.dragged(TaskColumns.PROJECT, 5000);

  // Then
  assert.deepEqual(chosen, { project: 320, status: 64, priority: 68 });
});

test('an edge dragged to the left widens the next column into its own', () => {
  // Given
  const layout = ColumnLayout.fitting(720, {});

  // When
  const chosen = layout.dragged(TaskColumns.PROJECT, 76);

  // Then
  assert.deepEqual(chosen, { project: 76, status: 120 });
});

test('dragged far to the left, the next column widens only to its widest', () => {
  // Given
  const layout = ColumnLayout.fitting(720, {});

  // When
  const chosen = layout.dragged(TaskColumns.PROJECT, -5000);

  // Then
  assert.deepEqual(chosen, { project: 68, status: 132 });
});

test('before Session, which never widens, an edge dragged to the left gives the names its room', () => {
  // Given
  const layout = ColumnLayout.fitting(720, {});

  // When
  const chosen = layout.dragged(TaskColumns.PRIORITY, 70);

  // Then
  assert.deepEqual(chosen, { priority: 70 });
});

test("the names' edge dragged to the left stops at 200px, the column before them making room past that", () => {
  // Given
  const layout = ColumnLayout.fitting(720, {});

  // When
  const chosen = layout.dragged(TaskColumns.NAME, 0);

  // Then
  assert.deepEqual(chosen, { id: 40, project: 140 });
});

test("dragging the names' edge chooses the width of the column after them", () => {
  // Given
  const layout = ColumnLayout.fitting(720, {});

  // When
  const chosen = layout.dragged(TaskColumns.NAME, 202);

  // Then
  assert.deepEqual(chosen, { project: 130 });
});

test("dragging the edge before the names chooses that column's width alone", () => {
  // Given
  const layout = ColumnLayout.fitting(720, {});

  // When
  const chosen = layout.dragged(TaskColumns.ID, 70);

  // Then
  assert.deepEqual(chosen, { id: 70 });
});

test('an edge dragged back to where it was chooses nothing', () => {
  // Given
  const layout = ColumnLayout.fitting(720, {});

  // When
  const chosen = layout.dragged(TaskColumns.PROJECT, 96);

  // Then
  assert.deepEqual(chosen, {});
});

test("every column shown has another after its edge but the last, and one that's hidden has none", () => {
  // Given
  const layout = ColumnLayout.fitting(460, {});

  // When
  const next = TaskColumns.ALL.map((column) => layout.next(column)?.key);

  // Then
  assert.deepEqual(next, [undefined, 'project', 'status', 'session', undefined, undefined]);
});

test('the widths saved are the ones chosen', () => {
  // Given
  const saved = { project: 150, priority: 70 };

  // When
  const chosen = ColumnLayout.chosenIn(saved);

  // Then
  assert.deepEqual(chosen, { project: 150, priority: 70 });
});

test("only what can be a column's width is taken from what's saved", () => {
  // Given
  const saved = { id: '60', name: 300, project: 150, status: 12, priority: 90.5, session: null, created: 84 };

  // When
  const chosen = ColumnLayout.chosenIn(saved);

  // Then
  assert.deepEqual(chosen, { project: 150 });
});

test("a width saved past its column's widest is taken as its widest", () => {
  // Given
  const saved = { status: 300, session: 120 };

  // When
  const chosen = ColumnLayout.chosenIn(saved);

  // Then
  assert.deepEqual(chosen, { status: 132, session: 80 });
});

test("what's saved that holds no widths chooses none", () => {
  // Given
  const saved = [undefined, [], 7, 'wide'];

  // When
  const chosen = saved.map((each) => ColumnLayout.chosenIn(each));

  // Then
  assert.deepEqual(chosen, [{}, {}, {}, {}]);
});
