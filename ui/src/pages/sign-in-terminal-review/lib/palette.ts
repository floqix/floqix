import type { ITheme } from '@xterm/xterm';

// The app's colours (src/styles/colors.css) as xterm.js takes them, for a terminal drawn in
// the app's own light look.
export class Palette {
  // The terminal's colours: near-black on the white of the box it's in, a link in the
  // app's blue, and the rest of a terminal's colours from the app's own, darker than a
  // dark terminal's, so each reads on white.
  static terminal(): ITheme {
    const grey = Palette.hex('--color-muted-foreground');
    const red = Palette.hex('--color-destructive');
    const green = Palette.hex('--color-success');
    const yellow = Palette.hex('--color-caution');
    const blue = Palette.hex('--color-link');
    const scrollbar = Palette.hex('--color-scrollbar');
    return {
      foreground: Palette.hex('--color-foreground'),
      background: Palette.hex('--color-card'),
      cursor: Palette.hex('--color-foreground'),
      cursorAccent: Palette.hex('--color-card'),
      selectionBackground: Palette.hex('--color-selection'),
      overviewRulerBorder: Palette.hex('--color-card'),
      scrollbarSliderBackground: scrollbar,
      scrollbarSliderHoverBackground: scrollbar,
      scrollbarSliderActiveBackground: scrollbar,
      red,
      green,
      yellow,
      blue,
      brightBlack: grey,
      brightRed: red,
      brightGreen: green,
      brightYellow: yellow,
      brightBlue: blue,
    };
  }

  // A colour of the palette, by its CSS variable, in hex with its opacity: xterm.js reads
  // no other way of writing one that's partly see-through. The browser mixes it, on a
  // canvas of one pixel.
  private static hex(variable: string) {
    const canvas = document.createElement('canvas');
    canvas.width = 1;
    canvas.height = 1;
    const context = canvas.getContext('2d');
    if (!context) return undefined;
    context.fillStyle = getComputedStyle(document.documentElement).getPropertyValue(variable).trim();
    context.fillRect(0, 0, 1, 1);
    const channels = [...context.getImageData(0, 0, 1, 1).data];
    return `#${channels.map((channel) => channel.toString(16).padStart(2, '0')).join('')}`;
  }
}
