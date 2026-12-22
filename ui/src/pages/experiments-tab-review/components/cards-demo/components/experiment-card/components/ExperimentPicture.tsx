import { File } from '@mynaui/icons-react';
import { StatusMark } from '@/components/sidebar/components/session-list/components/sidebar-tab/components/status-mark/StatusMark';

// A column of the board in the Board picture: the sidebar's grey track, 4px corners,
// with its cards 4px apart and 4px in.
const BOARD_COLUMN = 'flex flex-col gap-1 rounded-[4px] bg-secondary p-1';
// A session's card on it: a white bar with 3px corners and an open tab's 1px shadow.
const BOARD_CARD = 'h-3.5 shrink-0 rounded-[3px] bg-card shadow-elevation-sm';

// A small picture of what an experiment adds (id), for its card in option B, drawn with
// the app's own parts rather than a screenshot: for Board, a board of three columns
// under the sidebar's marks for working, waiting on you and done; for Terminal, a test
// run in the code font; for Files, three files with the lines added and taken away. It
// sits in a 156 by 104px well with the hairline edge and 6px corners. Screen readers
// skip it, as the card's words say the same.
interface ExperimentPictureProps {
  id: string;
}

export function ExperimentPicture({ id }: ExperimentPictureProps) {
  return (
    <div aria-hidden="true" className="h-[104px] w-[156px] shrink-0 overflow-hidden rounded-[6px] border border-border bg-background p-2">
      {id === 'board' ? <BoardPicture /> : id === 'terminal' ? <TerminalPicture /> : <FilesPicture />}
    </div>
  );
}

function BoardPicture() {
  return (
    <div className="grid h-full grid-cols-3 gap-1.5">
      <div className={BOARD_COLUMN}>
        <span className="flex h-3 items-center">
          <StatusMark working />
        </span>
        <span className={BOARD_CARD} />
        <span className={BOARD_CARD} />
      </div>
      <div className={BOARD_COLUMN}>
        <span className="flex h-3 items-center">
          <StatusMark asking />
        </span>
        <span className={BOARD_CARD} />
      </div>
      <div className={BOARD_COLUMN}>
        <span className="flex h-3 items-center">
          <StatusMark unread />
        </span>
        <span className={BOARD_CARD} />
        <span className={BOARD_CARD} />
        <span className={BOARD_CARD} />
      </div>
    </div>
  );
}

function TerminalPicture() {
  return (
    <div className="flex h-full flex-col gap-0.5 font-mono text-small-code text-command-text">
      <span>$ npm test</span>
      <span className="text-success">✓ 16 tests passed</span>
      <span className="flex items-center gap-1.5">
        $<span className="h-3 w-1.5 bg-foreground" />
      </span>
    </div>
  );
}

function FilesPicture() {
  return (
    <div className="flex h-full flex-col gap-1.5">
      <FileLine name="parser.ts" added="+12" removed="−3" />
      <FileLine name="scale.ts" added="+4" removed="−1" />
      <FileLine name="README.md" added="+2" removed="−0" />
    </div>
  );
}

// A file in the Files picture: its name after the file icon, and the lines added, in
// the green, and taken away, in the red, at the row's end.
interface FileLineProps {
  name: string;
  added: string;
  removed: string;
}

function FileLine({ name, added, removed }: FileLineProps) {
  return (
    <div className="flex items-center gap-1 text-small text-foreground">
      <span className="flex text-muted-foreground">
        <File size={12} />
      </span>
      <span className="min-w-0 flex-1 truncate">{name}</span>
      <span className="text-micro text-success tabular-nums">{added}</span>
      <span className="text-micro text-destructive tabular-nums">{removed}</span>
    </div>
  );
}
