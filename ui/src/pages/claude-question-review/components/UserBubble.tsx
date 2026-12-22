// A message you sent, as the chat draws one: a grey bubble at the conversation's right,
// at most 78% of its width and 560px, with 10px corners, its text (text) in the reply's
// 14px.
interface UserBubbleProps {
  text: string;
}

export function UserBubble({ text }: UserBubbleProps) {
  return (
    <div className="flex justify-end">
      <p className="max-w-[min(78%,560px)] rounded-[10px] bg-secondary px-3 py-2.5 text-reply whitespace-pre-wrap text-foreground">{text}</p>
    </div>
  );
}
