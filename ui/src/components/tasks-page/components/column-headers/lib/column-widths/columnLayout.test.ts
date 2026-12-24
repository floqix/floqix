// Tests for how the Tasks page's table shares out its width among its columns, and what a
// drag of an edge between two column headers chooses (columnLayout.ts). npm test runs them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { TaskColumns } from '../../../../lib/taskColumns.ts';
import { ColumnLayout } from './columnLayout.ts';

// Every column's width in layout.
const widthsIn = (layout: ColumnLayout) => Object.fromEntries(TaskColumns.ALL.map(({ column }) => [column, layout.widthOf(column)]));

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
  const chosen = { id: 90, project: 150, status: 80 };

  // When
  const layout = ColumnLayout.fitting(600, chosen);

  // Then
  assert.deepEqual(widthsIn(layout), { id: 0, name: 158, project: 150, status: 80, priority: 68, session: 80 });
});

test('when the names have too little room, the columns nearest them give up width first', () => {
  // Given
  const chosen = { project: 120, status: 300 };

  // When
  const layout = ColumnLayout.fitting(600, chosen);

  // Then
  assert.deepEqual(widthsIn(layout), { id: 0, name: 80, project: 68, status: 240, priority: 68, session: 80 });
});

test('an edge dragged to the right widens its column into the next one', () => {
  // Given
  const layout = ColumnLayout.fitting(720, {});

  // When
  const chosen = layout.dragged('project', 116);

  // Then
  assert.deepEqual(chosen, { project: 116, status: 80 });
});

test('once the next column is at its narrowest, the one after it makes room', () => {
  // Given
  const layout = ColumnLayout.fitting(720, {});

  // When
  const chosen = layout.dragged('project', 146);

  // Then
  assert.deepEqual(chosen, { project: 146, status: 64, priority: 82 });
});

test('when no column after the edge can make room, the names do', () => {
  // Given
  const layout = ColumnLayout.fitting(600, {});

  // When
  const chosen = layout.dragged('project', 136);

  // Then
  assert.deepEqual(chosen, { project: 136 });
});

test('however far an edge is dragged to the right, the names keep room to be read', () => {
  // Given
  const layout = ColumnLayout.fitting(600, {});

  // When
  const chosen = layout.dragged('project', 5000);

  // Then
  assert.deepEqual(chosen, { project: 244 });
});

test('an edge dragged to the left widens the next column into its own', () => {
  // Given
  const layout = ColumnLayout.fitting(720, {});

  // When
  const chosen = layout.dragged('project', 76);

  // Then
  assert.deepEqual(chosen, { project: 76, status: 120 });
});

test('dragged past its own narrowest, it takes the rest from the names, then from the columns before them', () => {
  // Given
  const layout = ColumnLayout.fitting(720, {});

  // When
  const chosen = layout.dragged('project', -5000);

  // Then
  assert.deepEqual(chosen, { id: 40, project: 68, status: 292 });
});

test("dragging the names' edge chooses the width of the column after them", () => {
  // Given
  const layout = ColumnLayout.fitting(720, {});

  // When
  const chosen = layout.dragged('name', 202);

  // Then
  assert.deepEqual(chosen, { project: 130 });
});

test("dragging the edge before the names chooses that column's width alone", () => {
  // Given
  const layout = ColumnLayout.fitting(720, {});

  // When
  const chosen = layout.dragged('id', 70);

  // Then
  assert.deepEqual(chosen, { id: 70 });
});

test('an edge dragged back to where it was chooses nothing', () => {
  // Given
  const layout = ColumnLayout.fitting(720, {});

  // When
  const chosen = layout.dragged('project', 96);

  // Then
  assert.deepEqual(chosen, {});
});

test("every column shown has another after its edge but the last, and one that's hidden has none", () => {
  // Given
  const layout = ColumnLayout.fitting(460, {});

  // When
  const next = TaskColumns.ALL.map(({ column }) => layout.next(column));

  // Then
  assert.deepEqual(next, [undefined, 'project', 'status', 'session', undefined, undefined]);
});

test('the widths saved are the ones chosen', () => {
  // Given
  const saved = '{"project":150,"priority":70}';

  // When
  const chosen = ColumnLayout.chosenIn(saved);

  // Then
  assert.deepEqual(chosen, { project: 150, priority: 70 });
});

test("only what can be a column's width is taken from what's saved", () => {
  // Given
  const saved = '{"id":"60","name":300,"project":150,"status":12,"priority":90.5,"session":null,"created":84}';

  // When
  const chosen = ColumnLayout.chosenIn(saved);

  // Then
  assert.deepEqual(chosen, { project: 150 });
});

test("what's saved that holds no widths chooses none", () => {
  // Given
  const saved = [null, 'null', '[]', '7', 'wide'];

  // When
  const chosen = saved.map((each) => ColumnLayout.chosenIn(each));

  // Then
  assert.deepEqual(chosen, [{}, {}, {}, {}, {}]);
});
