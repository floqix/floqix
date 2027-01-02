// Tests for how the app creates its container on the local machine
// (realLocalContainer.main.ts): the same as a host's setup creates it
// (app/host/src/host/container/appContainer.ts), so that a container keeps the same things
// whichever of the two created it. npm test runs them. They run no docker, which a machine
// that runs them may not have.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { AppContainer } from '../../../../../host/src/host/container/appContainer.ts';
import { ContainerImage } from '../../containerImage.ts';
import { RealLocalContainer } from './realLocalContainer.main.ts';

// What follows each option called name in args.
function valuesOf(args: string[], name: string) {
  return args.filter((_arg, index) => args[index - 1] === name);
}

test("keeps the container's files in the volumes a host's setup does", () => {
  // Given
  const { HostConfig } = AppContainer.settings('floqix', ContainerImage.NAME, { port: 2222 });

  // When
  const args = new RealLocalContainer().settings();

  // Then
  assert.deepEqual(valuesOf(args, '-v'), HostConfig.Binds);
});

test("restarts the container, and keeps its log, as a host's setup does", () => {
  // Given
  const { HostConfig } = AppContainer.settings('floqix', ContainerImage.NAME, { port: 2222 });

  // When
  const args = new RealLocalContainer().settings();

  // Then
  const settings = { restart: valuesOf(args, '--restart'), log: valuesOf(args, '--log-driver'), options: valuesOf(args, '--log-opt') };
  const expected = {
    restart: [HostConfig.RestartPolicy.Name],
    log: [HostConfig.LogConfig.Type],
    options: Object.entries(HostConfig.LogConfig.Config).map(([name, value]) => `${name}=${value}`),
  };
  assert.deepEqual(settings, expected);
});

test("publishes none of the container's ports, as the app reaches it with docker", () => {
  // Given
  const container = new RealLocalContainer();

  // When
  const args = container.settings();

  // Then
  assert.deepEqual(
    args.filter((arg) => ['-p', '--publish', '-P', '--network'].includes(arg)),
    [],
  );
});

test('names the container and its volumes after the name it is given', () => {
  // Given
  const container = new RealLocalContainer('floqix-check');

  // When
  const args = container.settings();

  // Then
  assert.deepEqual([valuesOf(args, '--name'), valuesOf(args, '-v')[0]], [['floqix-check'], 'floqix-check-home:/home/claude']);
});
