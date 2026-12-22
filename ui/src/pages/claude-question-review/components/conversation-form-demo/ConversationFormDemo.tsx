import { ReplyMarkdown } from '@/components/claude-input/components/message-list/components/reply-markdown/ReplyMarkdown';
import { DemoChat } from '@/pages/claude-question-review/components/DemoChat';
import { DemoTextBox } from '@/pages/claude-question-review/components/DemoTextBox';
import { UserBubble } from '@/pages/claude-question-review/components/UserBubble';
import { AnswerSheet } from '@/pages/claude-question-review/lib/answerSheet';
import { SampleQuestions } from '@/pages/claude-question-review/lib/sampleQuestions';
import { QuestionForm } from './components/QuestionForm';

// The demo of Claude's questions all at once, in the conversation where Claude asked
// them (QuestionForm), with the text box left as it is under the conversation: what you
// send from it goes to Claude in place of your answers. Once the questions have ended,
// the card stays, folded to what came of them, then Claude's next reply, or, when you
// skipped them, that you stopped Claude.
export function ConversationFormDemo() {
  const sheet = AnswerSheet.useAnswerSheet(SampleQuestions.QUESTIONS);
  const ended = sheet.ended();

  function handleSend(text: string) {
    if (!ended) sheet.sendInstead(text);
  }

  return (
    <DemoChat
      hint="Every question sits in the conversation, and the text box stays under it. Pick and send, or write an answer of your own in the text box."
      latest={ended ?? 'asking'}
      conversation={
        <>
          <QuestionForm sheet={sheet} />
          {ended === 'wrote' && <UserBubble text={sheet.written()} />}
          {(ended === 'sent' || ended === 'wrote') && <ReplyMarkdown text={SampleQuestions.NEXT_REPLY} cwd={undefined} />}
          {ended === 'skipped' && <p className="text-label text-chat-muted">The agent was interrupted by you</p>}
        </>
      }
      bottom={<DemoTextBox placeholder={ended ? 'Reply to Claude…' : 'Or answer in your own words…'} onSend={handleSend} />}
      onStartOver={() => sheet.startOver()}
    />
  );
}
