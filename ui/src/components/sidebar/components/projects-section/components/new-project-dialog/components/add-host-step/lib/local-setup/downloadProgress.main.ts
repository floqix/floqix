// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: how much of an image has come, added up from what Docker says of each of its
// layers as it downloads them (see PullLine). A layer that was here already isn't part of
// it, as Docker downloads nothing for it.
import type { PullLine } from '../../../../../../../../../../lib/interfaces/PullLine.main.ts';

// How much of a layer has come, and how big it is, in bytes, which is 0 until Docker says.
type Layer = { received: number; size: number; whole: boolean };

export class DownloadProgress {
  // What Docker says of a layer that has come whole, or of one it has started on.
  private static readonly WHOLE = ['Verifying Checksum', 'Download complete', 'Extracting', 'Pull complete'];
  private static readonly STARTED = ['Pulling fs layer', 'Waiting', 'Downloading'];

  private readonly layers = new Map<string, Layer>();

  // Takes in the next line Docker said.
  read({ id, status = '', progressDetail }: PullLine) {
    if (id === undefined) return;
    const whole = DownloadProgress.WHOLE.includes(status);
    if (!whole && !DownloadProgress.STARTED.includes(status)) return;
    const layer = this.layers.get(id) ?? { received: 0, size: 0, whole: false };
    this.layers.set(id, layer);
    if (whole) {
      layer.whole = true;
      layer.received = layer.size;
    } else if (progressDetail?.total) {
      layer.received = progressDetail.current ?? 0;
      layer.size = progressDetail.total;
    }
  }

  // How many bytes have come.
  received() {
    return this.sumOf((layer) => layer.received);
  }

  // How many bytes there are to come, with those that have, as far as Docker has said: it
  // gives each layer's size as it starts on it, the biggest among the first.
  size() {
    return this.sumOf((layer) => layer.size);
  }

  // Whether every layer has come, so that all Docker has left to do is extract them.
  isWhole() {
    return this.layers.size > 0 && [...this.layers.values()].every((layer) => layer.whole);
  }

  private sumOf(bytes: (layer: Layer) => number) {
    return [...this.layers.values()].reduce((sum, layer) => sum + bytes(layer), 0);
  }
}
