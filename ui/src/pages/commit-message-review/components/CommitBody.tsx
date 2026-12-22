import { CommitMessage } from '../lib/commitMessage';

// The text styles the body can take (size): the 12px one for text under a title, on
// relaxed lines, or 13px on 20px lines, where the body has the panel to itself.
const SIZES = {
  small: 'text-small-relaxed',
  regular: 'text-control',
};

// A commit's body (body; see CommitMessage.body): with the lines of each paragraph and
// list item joined, to wrap to the width it's given (joined), or as git keeps it, each
// line on its own. Joined, its paragraphs and lists are 8px apart, a list's items marked
// with dots, and the trailers at its end, such as Co-Authored-By, in grey.
interface CommitBodyProps {
  body: string;
  joined: boolean;
  size: keyof typeof SIZES;
}

export function CommitBody({ body, joined, size }: CommitBodyProps) {
  if (!joined) return <p className={`whitespace-pre-wrap wrap-break-word text-foreground ${SIZES[size]}`}>{body}</p>;

  return (
    <div className={`flex flex-col gap-2 wrap-break-word text-foreground ${SIZES[size]}`}>
      {CommitMessage.blocks(body).map((block, index) => {
        if (block.kind === 'paragraph') return <p key={index}>{block.text}</p>;
        if (block.kind === 'list') {
          return (
            <ul key={index} className="flex list-disc flex-col gap-1 pl-4 marker:text-muted-foreground">
              {block.items.map((item, itemIndex) => (
                <li key={itemIndex}>{item}</li>
              ))}
            </ul>
          );
        }
        return (
          <p key={index} className="text-muted-foreground">
            {block.lines.map((line, lineIndex) => (
              <span key={lineIndex} className="block">
                {line}
              </span>
            ))}
          </p>
        );
      })}
    </div>
  );
}
