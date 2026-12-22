import { ReplyMarkdown } from '@/components/claude-input/components/message-list/components/reply-markdown/ReplyMarkdown';
import { AnsweredRow } from '@/pages/claude-question-review/components/AnsweredRow';
import { DemoChat } from '@/pages/claude-question-review/components/DemoChat';
import { DemoTextBox } from '@/pages/claude-question-review/components/DemoTextBox';
import { QuestionCard } from '@/pages/claude-question-review/components/QuestionCard';
import { UserBubble } from '@/pages/claude-question-review/components/UserBubble';
import { AnswerSheet } from '@/pages/claude-question-review/lib/answerSheet';
import { SampleQuestions } from '@/pages/claude-question-review/lib/sampleQuestions';

// The demo of Claude's questions in a card in the conversation, where Claude asked them,
// one at a time (QuestionCard), with the text box left as it is under the conversation:
// what you send from it goes to Claude in place of your answers. Once they've ended, the
// card gives its place to a line that opens onto your answers (AnsweredRow), then
// Claude's next reply, or, when you skipped them, that you stopped Claude.
export function ConversationCardDemo() {
  const sheet = AnswerSheet.useAnswerSheet(SampleQuestions.QUESTIONS);
  const ended = sheet.ended();

  function handleSend(text: string) {
    if (!ended) sheet.sendInstead(text);
  }

  return (
    <DemoChat
      hint="The card sits in the conversation, and the text box stays under it. Pick in the card, or write an answer of your own in the text box."
      latest={ended ?? 'asking'}
      conversation={
        <>
          {ended ? <AnsweredRow sheet={sheet} /> : <QuestionCard sheet={sheet} />}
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
