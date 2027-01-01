// Tests for how setup reads what Docker sends (docker.ts). The calls it makes of Docker's
// API need Docker, so scripts/container/check.ts makes them, as it runs setup as the app's
// command does.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Docker } from './docker.ts';

// A frame of Docker's output for a container without a terminal: stream 1 or 2, then text.
function frame(stream: number, text: string) {
  const data = Buffer.from(text);
  const header = Buffer.alloc(8);
  header[0] = stream;
  header.writeUInt32BE(data.length, 4);
  return Buffer.concat([header, data]);
}

test("reads a container's output and errors apart, as Docker sends them", () => {
  // Given
  const raw = Buffer.concat([frame(1, 'ssh-ed25519 '), frame(2, 'a warning\n'), frame(1, 'AAAA\n')]);

  // When
  const streams = Docker.demux(raw);

  // Then
  assert.deepEqual(streams, { stdout: 'ssh-ed25519 AAAA\n', stderr: 'a warning\n' });
});

test('reads no output and no errors when Docker sends nothing', () => {
  // Given
  const raw = Buffer.alloc(0);

  // When
  const streams = Docker.demux(raw);

  // Then
  assert.deepEqual(streams, { stdout: '', stderr: '' });
});
