import { CommitMessage } from '../lib/commitMessage';
import { ListBlock } from '../lib/listBlock';
import { ParagraphBlock } from '../lib/paragraphBlock';
import { TrailersBlock } from '../lib/trailersBlock';

// A commit's body (body; see CommitMessage.body), as the user picked from a design review:
// its paragraphs and its lists' items with git's line breaks joined, so they wrap to the
// panel's width, each list's items marked with dots, and the trailers at its end, such as
// Co-Authored-By, a line each.
//
// Its look: 14px text on 1.5 lines, as a side panel's details have, its paragraphs and
// lists 12px apart and a list's items 4px apart, 20px in, with grey dots; the trailers in
// 12px grey.
interface CommitBodyProps {
  body: string;
}

export function CommitBody({ body }: CommitBodyProps) {
  return (
    <div className="flex flex-col gap-3 text-body wrap-break-word text-foreground">
      {CommitMessage.blocks(body).map((block, index) => {
        if (block instanceof ParagraphBlock) return <p key={index}>{block.text}</p>;
        if (block instanceof ListBlock) {
          return (
            <ul key={index} className="flex list-disc flex-col gap-1 pl-5 marker:text-muted-foreground">
              {block.items.map((item, itemIndex) => (
                <li key={itemIndex}>{item}</li>
              ))}
            </ul>
          );
        }
        if (!(block instanceof TrailersBlock)) return null;
        return (
          <p key={index} className="text-small text-muted-foreground">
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
