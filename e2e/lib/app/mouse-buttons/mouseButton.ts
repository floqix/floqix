// A mouse button that the tests press: its name, as the DevTools protocol says it, and the
// bit that says it's held down, in the buttons that each of the protocol's mouse events
// says are.
export abstract class MouseButton {
  abstract readonly name: string;
  abstract readonly bit: number;
}
