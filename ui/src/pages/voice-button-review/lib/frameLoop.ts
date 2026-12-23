import { useEffect, useEffectEvent } from 'react';

// Draws what moves with your voice, such as the ring around the microphone, before each
// frame the window paints, without React drawing the box again each time.
export class FrameLoop {
  // Calls draw before each frame while active.
  static useFrameLoop(draw: () => void, active: boolean) {
    const drawFrame = useEffectEvent(draw);
    useEffect(() => {
      if (!active) return undefined;
      let frame = requestAnimationFrame(function next() {
        drawFrame();
        frame = requestAnimationFrame(next);
      });
      return () => cancelAnimationFrame(frame);
    }, [active]);
  }
}
