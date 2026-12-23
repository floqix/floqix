import type { HeardWords } from './interfaces/HeardWords';

// The sentence the demos play in place of your voice: when each word is said, how loud the
// voice is, and what a speech model makes of it as it goes, at the pace that models tried on
// this computer kept, and with a mistake one of them made and then put right, "jso and web
// tokens" for "JSON web tokens". Times are in ms from when the microphone goes on.
export class SampleSpeech {
  private static readonly WORDS = [
    { word: 'Add', from: 400, to: 640 },
    { word: 'a', from: 660, to: 760 },
    { word: 'test', from: 780, to: 1080 },
    { word: 'for', from: 1110, to: 1270 },
    { word: 'expired', from: 1300, to: 1830 },
    { word: 'JSON', from: 1880, to: 2270 },
    { word: 'web', from: 2300, to: 2530 },
    { word: 'tokens,', from: 2560, to: 3080 },
    { word: 'then', from: 3520, to: 3750 },
    { word: 'run', from: 3780, to: 4010 },
    { word: 'npm', from: 4050, to: 4570 },
    { word: 'test', from: 4610, to: 4920 },
    { word: 'and', from: 5150, to: 5330 },
    { word: 'tell', from: 5360, to: 5580 },
    { word: 'me', from: 5600, to: 5740 },
    { word: 'what', from: 5770, to: 5970 },
    { word: 'fails.', from: 6000, to: 6520 },
  ];

  // What the model has heard from each moment on, the latest last: a phrase settles at the
  // pause after it.
  private static readonly HEARD: ({ from: number } & HeardWords)[] = [
    { from: 0, settled: '', unsettled: '' },
    { from: 1100, settled: '', unsettled: 'add a test' },
    { from: 1800, settled: '', unsettled: 'add a test for expired' },
    { from: 2500, settled: '', unsettled: 'add a test for expired jso and' },
    { from: 3000, settled: '', unsettled: 'add a test for expired jso and web' },
    { from: 3500, settled: 'Add a test for expired JSON web tokens,', unsettled: '' },
    { from: 4200, settled: 'Add a test for expired JSON web tokens,', unsettled: 'then run' },
    { from: 4800, settled: 'Add a test for expired JSON web tokens,', unsettled: 'then run npm' },
    { from: 5500, settled: 'Add a test for expired JSON web tokens,', unsettled: 'then run npm test and' },
    { from: 6100, settled: 'Add a test for expired JSON web tokens,', unsettled: 'then run npm test and tell me what' },
    { from: 7000, settled: 'Add a test for expired JSON web tokens, then run npm test and tell me what fails.', unsettled: '' },
  ];

  // What the model has heard by time.
  static heard(time: number): HeardWords {
    const { settled, unsettled } = SampleSpeech.HEARD.findLast((each) => each.from <= time) ?? SampleSpeech.HEARD[0];
    return { settled, unsettled };
  }

  // Everything said by time, as it's written once it has all settled.
  static written(time: number) {
    const said = SampleSpeech.WORDS.filter((each) => each.to <= time).map((each) => each.word);
    return said.join(' ').replace(/,$/, '');
  }

  // How loud the voice is at time, from 0, silent, to 1: each word swells and falls, with its
  // syllables in it, over the faint noise of a room.
  static level(time: number) {
    const room = 0.03 + 0.03 * Math.abs(Math.sin(time / 90));
    const word = SampleSpeech.WORDS.find((each) => time >= each.from && time <= each.to);
    if (!word) return room;
    const through = (time - word.from) / (word.to - word.from);
    return Math.max(room, Math.sqrt(Math.sin(Math.PI * through)) * (0.72 + 0.28 * Math.sin(time / 38)));
  }
}
