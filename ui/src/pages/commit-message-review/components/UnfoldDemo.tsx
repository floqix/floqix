import { useId, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ChevronRight } from '@mynaui/icons-react';
import { CommitMessage } from '../lib/commitMessage';
import type { DemoCommit } from '../lib/interfaces/DemoCommit';
import { SampleCommits } from '../lib/sampleCommits';
import { CommitBody } from './CommitBody';
import { DemoCommitMenu } from './DemoCommitMenu';
import { DemoFrame } from './DemoFrame';
import { PanelList } from './PanelList';

// How many characters of a hash a line shows, as git prints one cut short.
const SHORT_SHA = 7;

// Option A: each commit on its line, as now, with a chevron at its end, as a step in the
// chat has, and a click on the line opens it in place: its whole title, wrapped rather
// than cut short, and its whole body under the title, in line with it. Another click
// closes it. Any number can be open at once. The demo opens with the newest open.
export function UnfoldDemo() {
  const [width, setWidth] = useState(500);
  const [joined, setJoined] = useState(true);

  return (
    <DemoFrame width={width} joined={joined} onWidthChange={setWidth} onJoinedChange={setJoined}>
      <PanelList>
        <ul className="flex flex-col">
          {SampleCommits.COMMITS.map((commit, index) => (
            <li key={commit.sha}>
              <UnfoldRow commit={commit} joined={joined} startsOpen={index === 0} />
            </li>
          ))}
        </ul>
      </PanelList>
    </DemoFrame>
  );
}

// A commit (commit) on its line, as git log lists one: its hash cut short, its title,
// when Claude made it, and a chevron, with its ⋯ at the end while you point at it (see
// DemoCommitMenu). The line is a button that opens the commit in place, and closes
// it again, as a step in the chat opens onto its command (see StepRow): open, its title
// wraps onto as many lines as it needs, the chevron turns down, and its body follows
// under the title, in line with it (see CommitBody), its lines joined or not (joined),
// over 180ms. It starts open when startsOpen says so.
//
// Its look: as the panel's commit line, 32px with 8px corners and the 4% tint while its
// line is pointed at, over the body too while it's open, but not while only the body is,
// as a click there doesn't close it; the hash 11px mono grey, the title 13px, the time
// 11px light grey and the 12px chevron grey, all on the title's first line. The body is
// 12px on relaxed lines, 12px above the commit's bottom edge.
interface UnfoldRowProps {
  commit: DemoCommit;
  joined: boolean;
  startsOpen: boolean;
}

function UnfoldRow({ commit, joined, startsOpen }: UnfoldRowProps) {
  const [open, setOpen] = useState(startsOpen);
  const reduceMotion = useReducedMotion();
  const bodyId = useId();
  const body = CommitMessage.body(commit.message);

  function handleClick() {
    setOpen((now) => !now);
  }

  return (
    <div className="group/commit relative grid grid-cols-[auto_minmax(0,1fr)_auto_auto_auto] gap-x-2.5 rounded-lg has-[:focus-visible]:bg-interactive-hover [@media(hover:hover)_and_(pointer:fine)]:has-[>button:hover]:bg-interactive-hover [@media(hover:hover)_and_(pointer:fine)]:has-[>span:hover]:bg-interactive-hover">
      <button
        type="button"
        aria-expanded={open}
        aria-controls={bodyId}
        onClick={handleClick}
        className="col-span-4 grid cursor-pointer grid-cols-subgrid items-baseline py-1.5 pl-2 text-left outline-none"
      >
        <span className="font-mono text-caption text-muted-foreground">{commit.sha.slice(0, SHORT_SHA)}</span>
        <span className={`text-control text-foreground ${open ? 'wrap-break-word' : 'truncate'}`}>{CommitMessage.title(commit.message)}</span>
        <span className="text-caption text-passive tabular-nums">{commit.time}</span>
        <ChevronRight
          size={12}
          stroke={2}
          aria-hidden="true"
          className={`mt-1 self-start text-chat-muted transition-transform duration-150 motion-reduce:transition-none ${open ? 'rotate-90' : ''}`}
        />
      </button>
      <span className="col-start-5 row-start-1 flex self-start pt-1 pr-1 opacity-0 transition-opacity duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] group-hover/commit:opacity-100 focus-within:opacity-100 has-[[data-state=open]]:opacity-100 motion-reduce:transition-none">
        <DemoCommitMenu commit={commit} />
      </span>
      <AnimatePresence initial={false}>
        {open && body ? (
          <motion.div
            id={bodyId}
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: reduceMotion ? 0 : 0.18, ease: [0.22, 1, 0.36, 1] }}
            className="col-start-2 -col-end-1 overflow-hidden"
          >
            <div className="pr-3 pb-3">
              <CommitBody body={body} joined={joined} size="small" />
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
