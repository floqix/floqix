// Tests for which of what you've added is on in a project (projectSwitches.ts). npm test runs them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { ProjectSwitches } from './projectSwitches.ts';

test('everything is on in a project that keeps nothing of its switches', () => {
  // Given
  const switches = new ProjectSwitches();

  // When
  const on = ['skills/deploy', 'plugins/review@acme'].map((id) => switches.isOn(id));

  // Then
  assert.deepEqual(on, [true, true]);
});

test('what a project keeps as off is off, and the rest is on', () => {
  // Given
  const switches = new ProjectSwitches(['skills/deploy']);

  // When
  const on = ['skills/deploy', 'mcpServers/deploy'].map((id) => switches.isOn(id));

  // Then
  assert.deepEqual(on, [false, true]);
});

test('turning one off and another on again keeps the ID of each that is off once', () => {
  // Given
  const switches = new ProjectSwitches(['skills/deploy', 'skills/pdf']);

  // When
  const turned = switches.turned('mcpServers/notes', false).turned('mcpServers/notes', false).turned('skills/deploy', true);

  // Then
  assert.deepEqual(turned.customizationsOff(), ['skills/pdf', 'mcpServers/notes']);
});

test('what projects share has off only what is off in all of them', () => {
  // Given
  const all = [new ProjectSwitches(['skills/deploy', 'skills/pdf']), new ProjectSwitches(['skills/pdf', 'mcpServers/notes'])];

  // When
  const shared = [ProjectSwitches.shared(all), ProjectSwitches.shared([...all, new ProjectSwitches()]), ProjectSwitches.shared([])];

  // Then
  assert.deepEqual(shared.map((each) => each.customizationsOff()), [['skills/pdf'], [], []]);
});

test('switches are the same whichever order the ones that are off come in', () => {
  // Given
  const switches = new ProjectSwitches(['skills/deploy', 'skills/pdf']);
  const others = [['skills/pdf', 'skills/deploy'], ['skills/deploy'], ['skills/deploy', 'skills/notes'], []];

  // When
  const same = others.map((each) => switches.isSameAs(new ProjectSwitches(each)));

  // Then
  assert.deepEqual(same, [true, false, false, false]);
});
