import { useRef, useSyncExternalStore } from 'react';

// What option E's demo keeps: how long each key typed in it took to show, made up as you
// type, the latest last, and whether another chat is working meanwhile.
type Typed = { times: number[]; otherChatWorking: boolean };

// Option E's demo: how long each key you type in it takes to show, made up as you type,
// as the sample figures have keys take: mostly quick, and while another chat works,
// now and then slow. One TypingSimulation is made for the demo by useTypingSimulation,
// which draws the demo again at each key.
export class TypingSimulation {
  // How many of the latest keys the overlay draws.
  static readonly SHOWN = 40;

  private typed: Typed = { times: [], otherChatWorking: false };
  private readonly listeners = new Set<() => void>();

  static useTypingSimulation() {
    const made = useRef<TypingSimulation | null>(null);
    made.current ??= new TypingSimulation();
    const simulation = made.current;
    useSyncExternalStore(simulation.subscribe, simulation.snapshot);
    return simulation;
  }

  readonly subscribe = (listener: () => void) => {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  };

  readonly snapshot = () => this.typed;

  // Times a key you pressed.
  press() {
    this.change({ ...this.typed, times: [...this.typed.times, this.keyTime()] });
  }

  // Has another chat work, or stop, while you type.
  setOtherChatWorking(working: boolean) {
    this.change({ ...this.typed, otherChatWorking: working });
  }

  otherChatWorking() {
    return this.typed.otherChatWorking;
  }

  // How many keys you've typed.
  count() {
    return this.typed.times.length;
  }

  // The latest keys' times, in ms, the latest last.
  recent() {
    return this.typed.times.slice(-TypingSimulation.SHOWN);
  }

  // The time 1 in 20 of the keys took or longer, in ms, or undefined before there are
  // 20 keys.
  slowestOneIn20() {
    const { times } = this.typed;
    if (times.length < 20) return undefined;
    return times.toSorted((a, b) => b - a)[Math.floor(0.05 * times.length)];
  }

  private change(typed: Typed) {
    this.typed = typed;
    for (const listener of this.listeners) listener();
  }

  // How long a key takes, in ms: while another chat works, half take 16 ms or more, and
  // about a quarter 50 ms or more; otherwise about one in eight takes 16 ms or more.
  private keyTime() {
    const draw = Math.random();
    if (this.typed.otherChatWorking) {
      if (draw < 0.05) return 150 + Math.random() * 110;
      if (draw < 0.27) return 50 + Math.random() * 90;
      if (draw < 0.52) return 17 + Math.random() * 30;
    } else if (draw < 0.12) {
      return 17 + Math.random() * 25;
    }
    return 5 + Math.random() * 10;
  }
}
