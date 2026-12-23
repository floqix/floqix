import { SampleSpeech } from './sampleSpeech';

// Draws the recording bar's waveform on a canvas, in the canvas's own text colour: a bar for
// each 60ms of the dictation, as tall as the voice was loud then, the latest at the right,
// moving left as it goes on. Before the dictation began, and in silence, the bars are dots.
export class WaveformDrawing {
  // How long each bar stands for, in ms, how wide it is, and how far apart two start, in px.
  private static readonly BAR_TIME = 60;
  private static readonly BAR_WIDTH = 2;
  private static readonly BAR_STEP = 4;

  // Draws the waveform of a dictation that has gone on for time ms.
  static draw(canvas: HTMLCanvasElement, time: number) {
    const context = canvas.getContext('2d');
    if (!context) return;
    const { BAR_TIME, BAR_WIDTH, BAR_STEP } = WaveformDrawing;
    const { clientWidth: width, clientHeight: height } = canvas;
    WaveformDrawing.fit(canvas, context);
    context.clearRect(0, 0, width, height);
    context.fillStyle = getComputedStyle(canvas).color;
    const latest = Math.floor(time / BAR_TIME);
    const moved = ((time % BAR_TIME) / BAR_TIME) * BAR_STEP;
    for (const back of Array(Math.ceil(width / BAR_STEP) + 1).keys()) {
      const level = back > latest ? 0 : SampleSpeech.level((latest - back) * BAR_TIME);
      const tall = Math.max(BAR_WIDTH, level * height);
      context.beginPath();
      context.roundRect(width - BAR_WIDTH - back * BAR_STEP - moved, (height - tall) / 2, BAR_WIDTH, tall, BAR_WIDTH / 2);
      context.fill();
    }
  }

  // Gives the canvas a pixel for each of the screen's, so the bars are sharp.
  private static fit(canvas: HTMLCanvasElement, context: CanvasRenderingContext2D) {
    const scale = window.devicePixelRatio;
    const width = Math.round(canvas.clientWidth * scale);
    const height = Math.round(canvas.clientHeight * scale);
    if (canvas.width !== width) canvas.width = width;
    if (canvas.height !== height) canvas.height = height;
    context.setTransform(scale, 0, 0, scale, 0, 0);
  }
}
