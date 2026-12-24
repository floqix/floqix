import { useEffect, useEffectEvent, useRef } from 'react';

// Draws how loud your voice has been over the last seconds, on a canvas, in the canvas's own
// text colour: a bar for each 60 ms, as tall as your voice was loud then, the latest at the
// right, which move left as you speak. In silence, and before you began, they're dots.
export class WaveformDrawing {
  // How long each bar stands for, in ms, how wide it is, and how far apart two start, in px.
  private static readonly BAR_TIME = 60;
  private static readonly BAR_WIDTH = 2;
  private static readonly BAR_STEP = 4;

  // How many bars there were when the last one came, and when that was.
  private bars = 0;
  private lastCameAt = 0;

  // A ref for the canvas, which it's drawn on before each frame the window paints while
  // active, without React drawing anything again. readLevels gives how loud each 60 ms was,
  // from 0 to 1, the latest last. Once it's no longer active, it stands still.
  static useWaveformDrawing(readLevels: () => number[], active: boolean) {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const levels = useEffectEvent(readLevels);
    useEffect(() => {
      if (!active) return undefined;
      const drawing = new WaveformDrawing();
      let frame = requestAnimationFrame(function draw(now) {
        if (canvasRef.current) drawing.draw(canvasRef.current, levels(), now);
        frame = requestAnimationFrame(draw);
      });
      return () => cancelAnimationFrame(frame);
    }, [active]);
    return canvasRef;
  }

  // The processor draws it, rather than the graphics card (willReadFrequently): in a hidden
  // window, as the tests' are, a canvas the graphics card draws goes blank once nothing more
  // is drawn on it.
  private draw(canvas: HTMLCanvasElement, levels: number[], now: number) {
    const context = canvas.getContext('2d', { willReadFrequently: true });
    if (!context) return;
    const { BAR_WIDTH, BAR_STEP } = WaveformDrawing;
    const { clientWidth: width, clientHeight: height } = canvas;
    WaveformDrawing.fit(canvas, context);
    context.clearRect(0, 0, width, height);
    context.fillStyle = getComputedStyle(canvas).color;
    const moved = this.sinceLast(levels.length, now) * BAR_STEP;
    for (const back of Array(Math.ceil(width / BAR_STEP) + 1).keys()) {
      const tall = Math.max(BAR_WIDTH, (levels.at(-1 - back) ?? 0) * height);
      context.beginPath();
      context.roundRect(width - BAR_WIDTH - back * BAR_STEP - moved, (height - tall) / 2, BAR_WIDTH, tall, BAR_WIDTH / 2);
      context.fill();
    }
  }

  // How much of the time to the next bar has gone by since the last one came, from 0 to 1.
  private sinceLast(bars: number, now: number) {
    if (bars !== this.bars) this.lastCameAt = now;
    this.bars = bars;
    return Math.min(1, (now - this.lastCameAt) / WaveformDrawing.BAR_TIME);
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
