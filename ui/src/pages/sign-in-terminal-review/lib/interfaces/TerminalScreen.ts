// The screen that shows the mock terminal while it's on the page (see MockSignIn.connect).
export interface TerminalScreen {
  // Shows text, with the escape sequences a terminal reads.
  print(text: string): void;
  // Takes the keyboard.
  focus(): void;
}
