import { useState, type ReactNode } from 'react';
import { SkillRow } from '@/components/skills-page/components/SkillRow';
import { ToolbarSearch } from '@/components/skills-page/components/ToolbarSearch';
import { PageButtons } from '@/components/skills-page/pageButtons';
import { DemoSkills, type DemoSkill } from '../lib/demoSkills';
import { DemoDetails } from './DemoDetails';
import { DemoRow } from './DemoRow';

// How a demo's list shows which skills come with Floqix: only in their details, as the
// Skills page's rows say nothing of where a skill is ('details'); Built-in at the row's
// end ('tag'); a section of their own under yours ('section'); or their names as Claude
// knows them, floqix: first ('full-name').
type Look = 'details' | 'tag' | 'section' | 'full-name';

// The first skill that comes with Floqix, which each demo opens on, so its greyed-out
// Remove is in view from the start.
const FIRST_BUILT_IN = DemoSkills.ALL.find((skill) => skill.builtIn)?.path ?? null;

// A section's heading in the 'section' look, as a side panel's sections are captioned.
const HEADING = 'px-2 pb-1 text-small font-medium text-muted-foreground';

// The Skills page as it would be with the skills that come with Floqix listed too, drawn
// as the app draws it, at a smaller size: the title, the search, which works, and Add
// skills, which does nothing here; the list (look), and the details of the skill picked
// beside it, which open on one that comes with Floqix.
interface SkillsDemoProps {
  look: Look;
}

export function SkillsDemo({ look }: SkillsDemoProps) {
  const [query, setQuery] = useState('');
  const [selectedPath, setSelectedPath] = useState<string | null>(FIRST_BUILT_IN);
  const fullName = look === 'full-name';
  const shown = DemoSkills.shown(DemoSkills.ALL, query, fullName);
  const selected = shown.find((skill) => skill.path === selectedPath);
  const yours = shown.filter((skill) => !skill.builtIn);
  const builtIn = shown.filter((skill) => skill.builtIn);

  // Add skills answers, but does nothing.
  function ignore() {}

  function handleSelect(path: string) {
    setSelectedPath(path === selected?.path ? null : path);
  }

  function handleClose() {
    setSelectedPath(null);
  }

  function handleClearSearch() {
    setQuery('');
  }

  function rowOf(skill: DemoSkill) {
    const isSelected = skill.path === selected?.path;
    const select = () => handleSelect(skill.path);
    if (look === 'tag' || look === 'full-name') {
      return <DemoRow key={skill.path} skill={skill} mark={look} selected={isSelected} onSelect={select} />;
    }
    return <SkillRow key={skill.path} skill={skill} selected={isSelected} onSelect={select} />;
  }

  let list: ReactNode;
  if (shown.length === 0) {
    list = (
      <div className="flex flex-col items-center gap-1 py-12 text-center">
        <p className="text-control font-medium text-foreground">No skills match.</p>
        <button type="button" onClick={handleClearSearch} className={PageButtons.QUIET_SM}>
          Clear search
        </button>
      </div>
    );
  } else if (look === 'section') {
    list = (
      <div className="flex flex-col gap-5">
        {yours.length > 0 && (
          <section aria-label="Your skills" className="flex flex-col gap-0.5">
            <h5 className={HEADING}>Your skills</h5>
            {yours.map(rowOf)}
          </section>
        )}
        {builtIn.length > 0 && (
          <section aria-label="Built-in skills" className="flex flex-col gap-0.5">
            <div className="flex flex-col px-2 pb-1">
              <h5 className="text-small font-medium text-muted-foreground">Built-in</h5>
              <p className="text-caption text-passive">They come with Floqix, and Claude has them in every session.</p>
            </div>
            {builtIn.map(rowOf)}
          </section>
        )}
      </div>
    );
  } else {
    list = (
      <section aria-label="Skills" className="flex flex-col gap-0.5">
        {shown.map(rowOf)}
      </section>
    );
  }

  return (
    <div className="flex h-[500px] overflow-hidden rounded-[10px] border border-border bg-background">
      <div className="min-w-0 flex-1 overflow-y-auto [scrollbar-color:var(--color-scrollbar)_transparent] [scrollbar-width:thin]">
        <div className="mx-auto flex max-w-[560px] flex-col gap-5 px-4 pt-5 pb-6">
          <header className="flex items-start justify-between gap-4 px-2">
            <div className="flex min-w-0 flex-col gap-1">
              <h4 className="text-heading text-foreground">Skills</h4>
              <p className="text-control text-pretty text-muted-foreground">
                Skills you've found on this computer, and the ones that come with Floqix.
              </p>
            </div>
            <div className="flex shrink-0 items-center gap-1">
              <ToolbarSearch query={query} onQueryChange={setQuery} />
              <button type="button" onClick={ignore} className={PageButtons.PRIMARY_SM}>
                Add skills
              </button>
            </div>
          </header>
          {list}
        </div>
      </div>
      {selected && <DemoDetails key={selected.path} skill={selected} fullName={fullName} onClose={handleClose} />}
    </div>
  );
}
