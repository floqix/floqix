import { useState } from 'react';
import { ProjectMenu } from '@/components/sidebar/components/projects-section/components/project-item/components/ProjectMenu';
import { DemoProjectRow } from '@/pages/session-limit-review/components/demo-sidebar/components/DemoProjectRow';
import { DemoTab } from '@/pages/session-limit-review/components/DemoTab';
import type { MarkKind } from '@/pages/session-limit-review/components/WaitingMark';
import { DemoProject } from '@/pages/session-limit-review/lib/demoProject';
import type { DemoSession } from '@/pages/session-limit-review/lib/interfaces/DemoSession';

// The project's sessions with a limit of 2, one for each mark the sidebar has: two running,
// one that asks you something, which frees its place, two that wait their turn, one with
// an answer you haven't opened, and one you've seen. place is where one is in line, and
// minutes how long ago you last sent it a message.
const SESSIONS: (Pick<DemoSession, 'title' | 'doing' | 'unread'> & { place: number; minutes: number })[] = [
  { title: 'Fix login redirect', doing: 'working', unread: false, place: 0, minutes: 4 },
  { title: 'Test the checkout', doing: 'asking', unread: false, place: 0, minutes: 4 },
  { title: 'Speed up images', doing: 'working', unread: false, place: 0, minutes: 3 },
  { title: 'Rename API routes', doing: 'waiting', unread: false, place: 1, minutes: 3 },
  { title: 'Update the prices', doing: 'waiting', unread: false, place: 2, minutes: 2 },
  { title: 'Add a search box', doing: 'nothing', unread: true, place: 0, minutes: 12 },
  { title: 'Tidy up the icons', doing: 'nothing', unread: false, place: 0, minutes: 95 },
];

// One of the marks (mark) on a piece of the sidebar, as wide as the app's, under its number
// and name in the review (label): a project with its sessions as SESSIONS has them. A click
// on a session selects it, so that the mark shows on a selected row too.
interface MarkColumnProps {
  mark: MarkKind;
  label: string;
}

export function MarkColumn({ mark, label }: MarkColumnProps) {
  const [openedAt] = useState(() => Date.now());
  const [selected, setSelected] = useState('');

  function handleNothing() {}

  return (
    <div className="flex min-w-0 flex-col gap-2">
      <h4 className="text-label font-medium">{label}</h4>
      <div className="flex justify-center rounded-[12px] border border-border bg-sidebar py-3">
        <div className="w-60 px-2">
          <DemoProjectRow
            name={DemoProject.NAME}
            path={DemoProject.FOLDER}
            unread={SESSIONS.filter((session) => session.unread || session.doing === 'asking').length}
            menu={<ProjectMenu name={DemoProject.NAME} onRename={handleNothing} onDelete={handleNothing} />}
          >
            {SESSIONS.map(({ title, doing, unread, place, minutes }) => (
              <DemoTab
                key={title}
                title={title}
                doing={doing}
                unread={unread}
                selected={title === selected}
                lastMessageAt={openedAt - minutes * 60_000}
                limit={2}
                place={place}
                mark={mark}
                onSelect={() => setSelected(title)}
              />
            ))}
          </DemoProjectRow>
        </div>
      </div>
    </div>
  );
}
