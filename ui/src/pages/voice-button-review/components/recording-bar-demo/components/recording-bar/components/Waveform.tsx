import { useRef } from 'react';
import type { Dictation } from '../../../../../lib/dictation';
import { FrameLoop } from '../../../../../lib/frameLoop';
import { WaveformDrawing } from '../../../../../lib/waveformDrawing';

// How loud your voice has been over the last seconds of a dictation, as bars in the chat's
// grey that move left as you speak (see WaveformDrawing). The moment you stop, they stand
// still and fade to half, so it never looks as if it's still listening.
interface WaveformProps {
  dictation: Dictation;
}

export function Waveform({ dictation }: WaveformProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const listening = dictation.phase() === 'listening';
  FrameLoop.useFrameLoop(() => {
    if (canvasRef.current) WaveformDrawing.draw(canvasRef.current, dictation.time());
  }, listening);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`h-6 w-full text-chat-muted transition-opacity duration-150 motion-reduce:transition-none ${listening ? '' : 'opacity-50'}`}
    />
  );
}
