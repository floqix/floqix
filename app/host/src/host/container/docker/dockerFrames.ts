// The frames of output that Docker sends for a container without a terminal, as logs and
// exec do, read one after another, for setup to read what a command it ran printed (see
// Docker.demux). Each frame is 8 bytes, the first 1 for the command's output or 2 for its
// errors and the last four the size of what follows, and then that. It keeps where the
// next frame starts, so what reads the frames needn't.
export class DockerFrames {
  private readonly raw: Buffer;
  // Where the next frame starts.
  private at = 0;

  // The frames in raw, what Docker sent.
  constructor(raw: Buffer) {
    this.raw = raw;
  }

  // Whether another frame's 8 bytes are there.
  hasNextFrame() {
    return this.at + 8 <= this.raw.length;
  }

  // The next frame: the stream it's of, 1 or 2, and what it holds, as text.
  nextFrame() {
    const size = this.raw.readUInt32BE(this.at + 4);
    const frame = { stream: this.raw[this.at], text: this.raw.subarray(this.at + 8, this.at + 8 + size).toString('utf8') };
    this.at += 8 + size;
    return frame;
  }
}
