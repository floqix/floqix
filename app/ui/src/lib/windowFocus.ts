import { useEffect } from 'react';

// The window getting the focus, for the Skills page and a project's page to read again what
// you may have changed in another program meanwhile, such as a skill in your editor.
export class WindowFocus {
  // Calls onFocus each time the window gets the focus, while the component that calls this is
  // there. onFocus has to stay the same function from one time it's drawn to the next.
  static useWindowFocus(onFocus: () => void) {
    useEffect(() => {
      window.addEventListener('focus', onFocus);
      return () => window.removeEventListener('focus', onFocus);
    }, [onFocus]);
  }
}
