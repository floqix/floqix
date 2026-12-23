import { DemoTextBox } from '../../lib/demoTextBox';
import { DemoChat } from '../demo-chat/DemoChat';
import { DemoSendButton } from '../DemoSendButton';
import { MicButton } from '../MicButton';
import { RecordingBar } from './components/recording-bar/RecordingBar';

// Option B, working: the microphone beside the send button turns the row under the text into
// a recording bar while you speak, and what you said goes in the box once you stop.
export function RecordingBarDemo() {
  const box = DemoTextBox.useDemoTextBox({ live: false });
  const speaking = box.dictation.phase() !== 'off';
  return (
    <DemoChat box={box} bar={speaking ? <RecordingBar box={box} /> : undefined}>
      <MicButton box={box} />
      <DemoSendButton box={box} />
    </DemoChat>
  );
}
