import { DemoTextBox } from '../lib/demoTextBox';
import { DemoChat } from './demo-chat/DemoChat';
import { DemoSendButton } from './DemoSendButton';
import { MicButton } from './MicButton';

// Option A, working: the microphone beside the send button, there whatever is in the box,
// with your words in the box as you speak.
export function LiveWordsDemo() {
  const box = DemoTextBox.useDemoTextBox({ live: true });
  return (
    <DemoChat box={box}>
      <MicButton box={box} />
      <DemoSendButton box={box} />
    </DemoChat>
  );
}
