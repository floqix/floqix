// Runs in the main process (see TextBox.main.ts, which answers the page for it): the
// model that transcribes what you say on the local machine (see Transcriber), so what you
// say never leaves it. It's too big for the app's installers, so the app downloads it
// once, when you ask for it (see SpeechModelNote), into its data folder, where it stays.
// One download goes on at a time, for every chat, and the page hears how far it has come.
//
// It's OpenAI's Whisper for English in its second smallest size, base.en, as files for ONNX
// Runtime, which runs it: those that Xenova on Hugging Face made from OpenAI's, under its
// license, Apache-2.0. They're quantized: they hold its weights as 8-bit integers, which
// makes them a quarter of the size.
//
// In a copy of the app with a mock of it (see MockSpeech), it's always there.
import path from 'node:path';
import { app, BrowserWindow, net } from 'electron';
import type { SpeechModelStatus } from '../../../../../../lib/bridge.ts';
import { Bridge } from '../../../../../../lib/bridge/bridge.main.ts';
import { MockSpeech } from '../mockSpeech.main.ts';
import type { ModelFile } from './ModelFile.main.ts';
import { ModelDownload } from './modelDownload.main.ts';

export class SpeechModel {
  // Where its files are, at one commit, so that every copy of the app gets the same ones.
  private static readonly SOURCE = 'https://huggingface.co/Xenova/whisper-base.en/resolve/95bf40a508535962c6483ead40270b2e32267508';

  // Its files, by the names Transcriber loads them by.
  private static readonly FILES: ModelFile[] = [
    {
      name: 'encoder.onnx',
      url: `${SpeechModel.SOURCE}/onnx/encoder_model_quantized.onnx`,
      bytes: 23_200_856,
      sha256: 'd0d4e59e2842617b39787cece73d7e8f76f99b1697d3386c0e682eca2269f4a1',
    },
    {
      name: 'decoder.onnx',
      url: `${SpeechModel.SOURCE}/onnx/decoder_model_merged_quantized.onnx`,
      bytes: 53_707_027,
      sha256: 'a25afc5858a20aabb7652cb2d555996ebe10691a69bbdb423d5073d52f060325',
    },
    {
      name: 'vocabulary.json',
      url: `${SpeechModel.SOURCE}/vocab.json`,
      bytes: 999_186,
      sha256: 'f6bd25a65e4e63ca31360e9fb11c7e4f9a391a78385d640acd814092dd6eee4f',
    },
    {
      name: 'generation.json',
      url: `${SpeechModel.SOURCE}/generation_config.json`,
      bytes: 1_500,
      sha256: '1e57ed56ad1bd7f08a49ece7fe7daada674573805a35f8bdbbe68380aab5b1ee',
    },
  ];

  private static readonly TOTAL_BYTES = SpeechModel.FILES.reduce((total, file) => total + file.bytes, 0);

  // The download under way, or null for none, and how the model is without one until it's
  // there: still to be downloaded, or what came of the last download.
  private static current: ModelDownload | null = null;
  private static absent: 'missing' | 'failed' | 'no-space' = 'missing';

  // Settles once the last download has ended, which a cancelled one takes a moment to do:
  // the next one waits for it, as both would write the same file.
  private static ended: Promise<void> = Promise.resolve();

  // What the page was last told.
  private static told: SpeechModelStatus | null = null;

  // Where it's kept: the app's data folder is known only once main.ts has run.
  static folder() {
    return path.join(app.getPath('userData'), 'speech-model');
  }

  static status(): SpeechModelStatus {
    return {
      state: SpeechModel.state(),
      downloadedMb: Math.floor((SpeechModel.current?.receivedBytes() ?? 0) / 1e6),
      totalMb: Math.round(SpeechModel.TOTAL_BYTES / 1e6),
    };
  }

  // Starts downloading it, unless it's there or on its way already.
  static download() {
    if (SpeechModel.current || SpeechModel.isThere()) return;
    const download = new ModelDownload(SpeechModel.folder(), SpeechModel.FILES, net.fetch, SpeechModel.tellWindows);
    SpeechModel.follow(download);
    SpeechModel.ended = SpeechModel.ended.then(() => SpeechModel.run(download));
  }

  // Stops the download under way. The next one starts with the file it had got to.
  static cancelDownload() {
    SpeechModel.current?.cancel();
    SpeechModel.follow(null);
  }

  // Whether all of it is there, as it was downloaded, which takes a few tenths of a second
  // to find out.
  static async isIntact() {
    const corrupted = await ModelDownload.corrupted(SpeechModel.folder(), SpeechModel.FILES);
    return corrupted.length === 0 && SpeechModel.isThere();
  }

  // Removes what's corrupted of it, so that the page offers to download that again.
  static async removeCorrupted() {
    await ModelDownload.removeCorrupted(SpeechModel.folder(), SpeechModel.FILES);
    SpeechModel.tellWindows();
  }

  // Runs download to its end. One that was cancelled ends too, when another may be the one
  // under way.
  private static async run(download: ModelDownload) {
    const error = await download.run().catch((reason: NodeJS.ErrnoException) => reason);
    if (SpeechModel.current !== download) return;
    if (error) console.error("Couldn't download the speech model:", error);
    SpeechModel.follow(null, error ? SpeechModel.absentAfter(error) : 'missing');
  }

  // What a download that ended in error leaves: a full disk says so by this code on every
  // system.
  private static absentAfter(error: NodeJS.ErrnoException) {
    return error.code === 'ENOSPC' ? 'no-space' : 'failed';
  }

  // Has download be the one under way, or none for null, and absent how the model is
  // without one.
  private static follow(download: ModelDownload | null, absent: typeof SpeechModel.absent = 'missing') {
    SpeechModel.current = download;
    SpeechModel.absent = absent;
    SpeechModel.tellWindows();
  }

  private static state(): SpeechModelStatus['state'] {
    if (SpeechModel.current) return 'downloading';
    return SpeechModel.isThere() ? 'ready' : SpeechModel.absent;
  }

  private static isThere() {
    return MockSpeech.ON || ModelDownload.isComplete(SpeechModel.folder(), SpeechModel.FILES);
  }

  // Tells every window how the model is now, when that has changed: a download comes in
  // pieces far smaller than the megabytes the page counts.
  private static tellWindows() {
    const status = SpeechModel.status();
    if (SpeechModel.told?.state === status.state && SpeechModel.told.downloadedMb === status.downloadedMb) return;
    SpeechModel.told = status;
    for (const win of BrowserWindow.getAllWindows()) Bridge.send(win.webContents, 'speech:model-status', status);
  }
}
