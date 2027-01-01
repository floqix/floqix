// Tests for what's taken as an app's public key (appKey.ts).
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { AppKey } from './appKey.ts';

// An app's key, as the app makes it, and that of an app on another machine.
const KEY = 'ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAIGpUuZ1uGq7pXb8Zr3n0fWm4qWbB1Fi8D3k2mP0cWz9X floqix-app';
const OTHER = 'ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAIBhR7mWz0kYp4vN2cT8qLs5dJx1aE9fG3oU6iP2rQyZb floqix-app';

test("takes an app's key, with its comment or without, its spaces made single", () => {
  // Given
  const bare = KEY.split(' ').slice(0, 2).join(' ');
  const texts = [KEY, `  ${KEY.replace(' ', '   ')}\n`, bare];

  // When
  const keys = texts.map(AppKey.of);

  // Then
  assert.deepEqual(keys, [KEY, KEY, bare]);
});

test("takes nothing else as an app's key: no options, no second key, nothing to run", () => {
  // Given
  const texts = [
    undefined,
    '',
    'floqix-app',
    `command="sh" ${KEY}`,
    `restrict ${KEY}`,
    `${KEY}\n${OTHER}`,
    `${KEY} more`,
    `${KEY}; rm -rf /`,
    `${KEY}"`,
    'ssh-dss AAAAB3NzaC1kc3MAAACBAP',
    'ssh-ed25519 AAAA$(id)',
  ];

  // When
  const keys = texts.map(AppKey.of);

  // Then
  assert.deepEqual(keys, texts.map(() => undefined));
});
