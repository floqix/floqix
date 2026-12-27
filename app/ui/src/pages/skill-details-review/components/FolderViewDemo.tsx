import { useState, type KeyboardEvent, type ReactNode } from 'react';
import { File, Folder } from '@mynaui/icons-react';
import type { Skill } from '@/lib/bridge';
import { SampleSkills } from '../lib/sampleSkills';
import { BackButton } from './BackButton';
import { DemoFrame } from './DemoFrame';
import { SkillActions } from './SkillActions';
import { SkillInstructions } from './SkillInstructions';
import { SkillList } from './SkillList';

// Option H: a skill opens as a page, as in C, but as the folder it is: its files down
// the left, as an editor's explorer lists them, and the one picked beside them. SKILL.md
// shows its frontmatter as a table, as GitHub does, over the instructions drawn from
// their Markdown. Where there's no room for the files' column, they're a row of tabs.
export function FolderViewDemo() {
  const [open, setOpen] = useState<string | undefined>(SampleSkills.FIRST);
  const [clicked, setClicked] = useState(false);

  function handleSelect(name: string | undefined) {
    setClicked(true);
    setOpen(name);
  }
  const skill = open ? SampleSkills.named(open) : undefined;
  return (
    <DemoFrame hint="Pick a file at the left (or in the row at the top, when narrow). Back or Escape returns to the list.">
      <div hidden={skill !== undefined} className="h-full">
        <SkillList selected={undefined} onSelect={handleSelect} />
      </div>
      {skill && <FolderView key={skill.name} skill={skill} focusOnOpen={clicked} onBack={() => setOpen(undefined)} />}
    </DemoFrame>
  );
}

interface FolderViewProps {
  skill: Skill;
  focusOnOpen: boolean;
  onBack: () => void;
}

function FolderView({ skill, focusOnOpen, onBack }: FolderViewProps) {
  const files = ['SKILL.md', ...skill.files];
  const [file, setFile] = useState('SKILL.md');
  const source = SampleSkills.source(skill);

  const fileButtons = files.map((name) => (
    <button
      key={name}
      type="button"
      aria-current={file === name}
      onClick={() => setFile(name)}
      className={[
        'flex shrink-0 cursor-pointer items-center gap-2 rounded-md px-2 py-1 text-left font-mono text-caption outline-none hover:bg-interactive-hover focus-visible:bg-interactive-hover',
        file === name ? 'bg-interactive-hover text-foreground' : 'text-muted-foreground',
      ].join(' ')}
    >
      {name.endsWith('/') ? <Folder size={14} aria-hidden="true" /> : <File size={14} aria-hidden="true" />}
      {name}
    </button>
  ));

  return (
    <SkillReaderShell skill={skill} focusOnOpen={focusOnOpen} onBack={onBack}>
      <div className="flex min-h-0 flex-1 flex-col @2xl:flex-row">
        <nav aria-label="Files" className="flex shrink-0 gap-1 overflow-x-auto border-b border-border p-2 @2xl:w-48 @2xl:flex-col @2xl:border-r @2xl:border-b-0">
          {fileButtons}
        </nav>
        <div className="min-h-0 min-w-0 flex-1 overflow-y-auto px-6 py-5 [scrollbar-color:var(--color-scrollbar)_transparent] [scrollbar-width:thin]">
          {file === 'SKILL.md' ? (
            <div className="flex max-w-[70ch] flex-col gap-5">
              <table className="w-full border-collapse text-small">
                <tbody>
                  {source.fields().map((field) => (
                    <tr key={field.name} className="border-b border-border align-top">
                      <th scope="row" className="py-1.5 pr-4 text-left font-mono font-normal whitespace-nowrap text-muted-foreground">
                        {field.name}
                      </th>
                      <td className="py-1.5 text-foreground">{field.value}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <SkillInstructions skill={skill} />
            </div>
          ) : (
            <p className="text-body text-muted-foreground">The demo has no {file}. The app would show it as SKILL.md is shown: Markdown drawn, anything else as code.</p>
          )}
        </div>
      </div>
    </SkillReaderShell>
  );
}

interface SkillReaderShellProps {
  skill: Skill;
  focusOnOpen: boolean;
  onBack: () => void;
  children: ReactNode;
}

// The bar of a skill's page, with Back and its actions, over what the option shows.
function SkillReaderShell({ skill, focusOnOpen, onBack, children }: SkillReaderShellProps) {
  function handleKeyDown(event: KeyboardEvent) {
    if (event.key !== 'Escape') return;
    event.preventDefault();
    onBack();
  }

  return (
    <div
      onKeyDown={handleKeyDown}
      className="flex h-full min-h-0 flex-col"
    >
      <div className="flex shrink-0 flex-wrap items-center gap-2 border-b border-border px-3 py-2">
        <BackButton label="Skills" focusOnOpen={focusOnOpen} onBack={onBack} />
        <span className="min-w-0 flex-1 truncate text-control font-medium text-foreground">{skill.name}</span>
        <div className="flex gap-1">
          <SkillActions />
        </div>
      </div>
      {children}
    </div>
  );
}
