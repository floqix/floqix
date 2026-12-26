import { useEffect, useState } from 'react';

// For something that appears at once the first time it shows, and fades in and out after
// that, such as the turn minimap (see TurnMinimap).
export class FirstAppearance {
  // Whether what calls it fades: not until a frame after it first shows (shown), so that
  // first appearance is drawn without a fade, and from then on.
  static useFades(shown: boolean) {
    const [fades, setFades] = useState(false);
    useEffect(() => {
      if (!shown || fades) return;
      const frame = requestAnimationFrame(() => setFades(true));
      return () => cancelAnimationFrame(frame);
    }, [shown, fades]);
    return fades;
  }
}
