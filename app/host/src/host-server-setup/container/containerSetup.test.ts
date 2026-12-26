// Tests for how host-server setup (containerSetup.ts) finds the container it runs in.
// scripts/container/check.ts runs it, with Docker, as the app's command does.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { ContainerSetup } from './containerSetup.ts';

const ID = 'a'.repeat(64);

test('finds its own container by the paths of the files Docker mounts in it', () => {
  // Given
  const mountinfo = `1 2 0:1 / / rw - overlay overlay rw\n3 1 8:1 /var/lib/docker/containers/${ID}/hostname /etc/hostname rw - ext4 /dev/sda1 rw\n`;

  // When
  const id = ContainerSetup.ownId(mountinfo, 'aaaaaaaaaaaa');

  // Then
  assert.equal(id, ID);
});

test('finds its own container by its hostname when no file Docker mounts names it', () => {
  // Given
  const mountinfo = '';

  // When
  const id = ContainerSetup.ownId(mountinfo, 'aaaaaaaaaaaa');

  // Then
  assert.equal(id, 'aaaaaaaaaaaa');
});
