import { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion, type Variants } from 'motion/react';

// A message comes in from the side it's on in the conversation, and the one it takes the
// place of goes out the other way: going up, the one before comes down from above.
const ROLL: Variants = {
  from: (up: boolean) => ({ opacity: 0, y: up ? -12 : 12 }),
  here: { opacity: 1, y: 0 },
  to: (up: boolean) => ({ opacity: 0, y: up ? 12 : -12 }),
};

// One of the messages you sent (text, the one at index), on one line, cut short with an
// ellipsis. When another takes its place, it rolls over to it in 180ms, down to an earlier
// one and up to a later one, or changes at once under reduced motion. It takes the text
// style and colour of what it's in, and the room left beside what else is there.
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
      <AnimatePresence initial={false} custom={shown.up} mode="popLayout">
        <motion.span
          key={index}
          custom={shown.up}
          variants={ROLL}
          initial="from"
          animate="here"
          exit="to"
          transition={{ duration: reduceMotion ? 0 : 0.18, ease: [0.23, 1, 0.32, 1] }}
          className="block truncate"
        >
          {text}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}
