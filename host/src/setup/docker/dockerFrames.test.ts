// Tests for DockerFrames (dockerFrames.ts), with what docker.test.ts doesn't check through
// Docker.demux, which reads Docker's output with one: output that Docker cut short.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { DockerFrames } from './dockerFrames.ts';

// A frame of Docker's output for a container without a terminal: stream 1 or 2, then text.
function frame(stream: 1 | 2, text: string) {
  const data = Buffer.from(text);
  const header = Buffer.alloc(8);
  header[0] = stream;
  header.writeUInt32BE(data.length, 4);
  return Buffer.concat([header, data]);
}

// Each of frames, in turn.
function each(frames: DockerFrames) {
  const read: { stream: number; text: string }[] = [];
  while (frames.hasNextFrame()) read.push(frames.nextFrame());
  return read;
}

test('reads each frame: the stream it’s of, and its text', () => {
  // Given
  const frames = new DockerFrames(Buffer.concat([frame(1, 'out'), frame(2, 'err')]));

  // When
  const read = each(frames);

  // Then
  assert.deepEqual(read, [
    { stream: 1, text: 'out' },
    { stream: 2, text: 'err' },
  ]);
});

test('reads no frame from what’s left that’s shorter than a frame’s 8 bytes', () => {
  // Given
  const frames = new DockerFrames(Buffer.concat([frame(1, 'out'), Buffer.from([1, 0, 0])]));

  // When
  const read = each(frames);

  // Then
  assert.deepEqual(read, [{ stream: 1, text: 'out' }]);
});

test('reads what there is of a frame whose text was cut short', () => {
  // Given
  const frames = new DockerFrames(frame(2, 'errors').subarray(0, 11));

  // When
  const read = each(frames);

  // Then
  assert.deepEqual(read, [{ stream: 2, text: 'err' }]);
});
