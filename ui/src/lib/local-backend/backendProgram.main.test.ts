// Tests for the command that starts the local backend (backendProgram.main.ts). npm test runs
// them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { BackendProgram } from './backendProgram.main.ts';

test('the backend runs on the program the app runs on', () => {
  // Given
  const env = { PATH: '/usr/bin' };

  // When
  const { command, args } = BackendProgram.of('/opt/floqix/floqix', '/opt/floqix/resources/host/src/main.ts', env);

  // Then
  assert.deepEqual([command, ...args], ['/opt/floqix/floqix', '/opt/floqix/resources/host/src/main.ts']);
});

test('from a mounted AppImage, the backend runs from the AppImage, which finds the host server in its own mount', () => {
  // Given
  const mount = '/tmp/.mount_floqixAb12';
  const env = { APPIMAGE: '/home/user/floqix.AppImage', APPDIR: mount };

  // When
  const { command, args } = BackendProgram.of(`${mount}/floqix`, `${mount}/resources/host/src/main.ts`, env);

  // Then
  const code = "import(require('node:url').pathToFileURL(require('node:path').join(process.env.APPDIR, \"resources/host/src/main.ts\")).href)";
  assert.deepEqual([command, ...args], ['/home/user/floqix.AppImage', '-e', code, '--', '--no-sandbox']);
});

test('from an AppImage that is extracted, the backend runs from the extracted files', () => {
  // Given
  const folder = '/tmp/appimage_extracted_0123';
  const env = { APPIMAGE: '/home/user/floqix.AppImage', APPDIR: folder };

  // When
  const { command } = BackendProgram.of(`${folder}/floqix`, `${folder}/resources/host/src/main.ts`, env);

  // Then
  assert.equal(command, `${folder}/floqix`);
});
