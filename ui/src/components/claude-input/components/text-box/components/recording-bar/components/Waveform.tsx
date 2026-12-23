import type { Dictation } from '@/components/claude-input/lib/dictation/dictation';
import { WaveformDrawing } from '../lib/waveformDrawing';

// How loud your voice has been over the last seconds you've spoken (dictation), as bars in
// the chat's grey that move left as you speak (see WaveformDrawing), so you can see that the
// microphone hears you. Once it's off, they stand still and fade to half.
interface WaveformProps {
  dictation: Dictation;
}

export function Waveform({ dictation }: WaveformProps) {
  const isMicrophoneOff = dictation.phase() === 'writing' || dictation.phase() === 'stuck';
  const canvasRef = WaveformDrawing.useWaveformDrawing(() => dictation.levels(), !isMicrophoneOff);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`h-6 w-full text-chat-muted transition-opacity duration-150 motion-reduce:transition-none ${isMicrophoneOff ? 'opacity-50' : ''}`}
    />
  );
}
