import { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion, type Variants } from 'motion/react';

// A message comes in from the side it's on in the conversation, 12px away, and the one it
// takes the place of goes out the other way: going up, the one before comes down from
// above.
const ROLL: Variants = {
  from: (up: boolean) => ({ opacity: 0, y: up ? -12 : 12 }),
  here: { opacity: 1, y: 0 },
  to: (up: boolean) => ({ opacity: 0, y: up ? 12 : -12 }),
};

// One of the messages you sent (text, the one at index among them), on one line,
// truncated with an ellipsis. When another takes its place, it rolls over to it in 180ms,
// or changes at once under reduced motion. It takes the text style and colour of what
// it's in, and the room that leaves it.
interface RollingPromptProps {
  index: number;
  text: string;
}

export function RollingPrompt({ index, text }: RollingPromptProps) {
  const reduceMotion = useReducedMotion();
  // The message shown, and whether it came from further up than the one before it.
  const [shown, setShown] = useState({ index, up: true });
  if (shown.index !== index) setShown({ index, up: index < shown.index });

  return (
    <span className="relative block min-w-0 flex-1 overflow-hidden">
      {/* Two elements for each message: the outer says where the roll is, and the inner
          moves. motion takes an element with an initial of its own back there each time
          it's shown again, so in one, the line would roll each time you came back to its
          chat. */}
      <AnimatePresence initial={false} custom={shown.up} mode="popLayout">
        <motion.span key={index} initial={reduceMotion ? false : 'from'} animate="here" exit="to" className="block">
          <motion.span
            custom={shown.up}
            variants={ROLL}
            transition={{ duration: reduceMotion ? 0 : 0.18, ease: [0.23, 1, 0.32, 1] }} // ease-out-quint
            className="block truncate"
          >
            {text}
          </motion.span>
        </motion.span>
      </AnimatePresence>
    </span>
  );
}
