import { SendButton } from '@/components/claude-input/components/text-box/components/SendButton';
import type { DemoTextBox } from '../lib/demoTextBox';

// The app's send button under a demo's text box (box): it sends what's in it, queues it
// while Claude works, and stops Claude while there's nothing to queue.
interface DemoSendButtonProps {
  box: DemoTextBox;
}

export function DemoSendButton({ box }: DemoSendButtonProps) {
  const empty = box.text().trim() === '';
  const stops = box.working() && empty;
  let label = box.working() ? 'Queue message' : 'Send message';
  if (stops) label = 'Stop turn';
  return <SendButton disabled={empty && !stops} stop={stops} label={label} onStop={box.stopClaude} />;
}
