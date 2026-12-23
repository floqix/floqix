import { useEffect } from 'react';
import { DemoTextBox } from '../lib/demoTextBox';
import { DemoChat } from './demo-chat/DemoChat';
import { DemoSendButton } from './DemoSendButton';
import { MicButton } from './MicButton';

// Option C, working: the send button is the microphone while the box is empty, unless Claude
// is at work, when it's Stop, and turns back into the arrow once you've stopped speaking.
// Worked from the keyboard, the microphone then goes with the focus, so the box takes it,
// rather than the arrow, where one press more would send.
export function OneButtonDemo() {
  const box = DemoTextBox.useDemoTextBox({ live: true });
  const speaks = box.dictation.phase() !== 'off' || (box.text() === '' && !box.working());

  useEffect(() => {
    if (!speaks && document.activeElement === document.body) box.focus();
  }, [box, speaks]);

  return <DemoChat box={box}>{speaks ? <MicButton box={box} main /> : <DemoSendButton box={box} />}</DemoChat>;
}
