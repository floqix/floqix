import { MessageList } from '@/components/claude-input/components/message-list/MessageList';
import type { DemoSession } from '@/pages/image-viewer-review/lib/demoSession';
import { SampleConversation } from '@/pages/image-viewer-review/lib/sampleConversation';
import { DemoTextBox } from './components/DemoTextBox';
import { SampleChat } from './lib/sampleChat';

// The chat of a demo's session: the app's own conversation (see MessageList), and its text box. A
// click on any image in it opens it where the option puts it. While something covers the chat
// (covered), it's out of reach.
interface DemoChatProps {
  session: DemoSession;
  covered: boolean;
}

export function DemoChat({ session, covered }: DemoChatProps) {
  const chatRef = SampleChat.useSampleChat();

  return (
    <div ref={chatRef} inert={covered} className="flex min-h-0 min-w-0 flex-1 flex-col pr-11 pl-4">
      <MessageList messages={SampleConversation.MESSAGES} onOpenImage={session.openImage} />
      <div className="centre-column pb-3">
        <DemoTextBox session={session} />
      </div>
    </div>
  );
}
