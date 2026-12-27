// Tests for which of electron-updater's updaters installs a version of the app in place
// of a copy of it, on each system (updaterKind.main.ts). npm test runs them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { UpdaterKind } from './updaterKind.main.ts';

// Where an AppImage may run from, as APPIMAGE names it.
const APP_IMAGE = '/home/someone/Applications/floqix-1.4.0-linux-x86_64.AppImage';

test('a copy installed on Windows installs a version with its NSIS installer', () => {
  // Given
  const system = 'win32';

  // When
  const kind = UpdaterKind.of(system, true, undefined, undefined);

  // Then
  assert.equal(kind, UpdaterKind.NSIS);
});

test("an AppImage puts the new AppImage in its place, even carrying the .deb's package-type file", () => {
  // Given
  const packageType = 'deb';

  // When
  const kind = UpdaterKind.of('linux', true, APP_IMAGE, packageType);

  // Then
  assert.equal(kind, UpdaterKind.APP_IMAGE);
});

test('a copy installed from the .deb installs the new .deb', () => {
  // Given
  const packageType = 'deb';

  // When
  const kind = UpdaterKind.of('linux', true, undefined, packageType);

  // Then
  assert.equal(kind, UpdaterKind.DEB);
});

test("a Linux copy that's neither an AppImage nor from the .deb doesn't install a version itself", () => {
  // Given
  const packageType = undefined;

  // When
  const kind = UpdaterKind.of('linux', true, undefined, packageType);

  // Then
  assert.equal(kind, null);
});

test('a copy installed on macOS installs a version through Squirrel.Mac', () => {
  // Given
  const system = 'darwin';

  // When
  const kind = UpdaterKind.of(system, true, undefined, undefined);

  // Then
  assert.equal(kind, UpdaterKind.MAC);
});

test("a copy on a system it isn't made for doesn't install a version itself", () => {
  // Given
  const system = 'freebsd';

  // When
  const kind = UpdaterKind.of(system, true, undefined, undefined);

  // Then
  assert.equal(kind, null);
});

test("a copy run from source doesn't install a version itself, on any system", () => {
  // Given
  const systems = ['win32', 'linux', 'darwin'];

  // When
  const kinds = systems.map((system) => UpdaterKind.of(system, false, APP_IMAGE, 'deb'));

  // Then
  assert.deepEqual(kinds, [null, null, null]);
});
