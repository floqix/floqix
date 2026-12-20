import { useState, type ReactNode } from 'react';
import { Checkbox } from '@/components/common/Checkbox';
import { CollapseChevron } from '@/components/common/CollapseChevron';
import { SkillRow } from '@/components/skills-page/components/SkillRow';
import { ToolbarSearch } from '@/components/skills-page/components/ToolbarSearch';
import { PageButtons } from '@/components/skills-page/pageButtons';
import { DemoSkills, type DemoSkill } from '../lib/demoSkills';
import { DemoWording } from '../lib/demoWording';
import { DemoDetails } from './DemoDetails';
import { ShowMenu } from './ShowMenu';
import { WordingSwitch } from './WordingSwitch';

// What you click to show the skills that come with Floqix, which start hidden: a row in a
// ⋯ menu beside the search ('menu'); a line at the end of your skills that unfolds them
// ('line'); a checkbox beside the search ('checkbox'); or a setting on a Skills tab in
// Settings, drawn over the page ('settings').
type Reveal = 'menu' | 'line' | 'checkbox' | 'settings';

// What the skills that come with Floqix are, said under their heading once they show.
const WHAT = 'They come with Floqix, and Claude has them in every session.';

// The Skills page as it would be with the skills that come with Floqix hidden until you
// ask for them (reveal), drawn as the app draws it, at a smaller size: the title, the
// search, which works, and Add skills, which does nothing here; your skills; and once
// they show, the ones that come with Floqix after yours, under their heading. A click on
// a row opens its details beside the list. The switch over it tries the words for them
// (WordingSwitch).
interface SkillsDemoProps {
  reveal: Reveal;
}

export function SkillsDemo({ reveal }: SkillsDemoProps) {
  const wording = DemoWording.useWording();
  const words = DemoWording.wordsOf(wording);
  const [query, setQuery] = useState('');
  // Whether the skills that come with Floqix show, or, for the line, are unfolded.
  const [shown, setShown] = useState(false);
  const [selectedPath, setSelectedPath] = useState<string | null>(null);
  const found = DemoSkills.found(query);
  const yours = found.filter((skill) => !skill.builtIn);
  const builtIn = found.filter((skill) => skill.builtIn);
  const selected = (shown ? found : yours).find((skill) => skill.path === selectedPath);
  // The line stays in the list, folded or not, while the search matches a skill it holds;
  // the other ways show those skills under their heading.
  const line = reveal === 'line' && builtIn.length > 0;
  const section = reveal !== 'line' && shown && builtIn.length > 0;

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

  function handleShownChange(next: boolean) {
    setShown(next);
  }

  function handleCheckedChange(checked: boolean | 'indeterminate') {
    setShown(checked === true);
  }

  function handleLineClick() {
    setShown((was) => !was);
  }

  function rowOf(skill: DemoSkill) {
    return <SkillRow key={skill.path} skill={skill} selected={skill.path === selected?.path} onSelect={() => handleSelect(skill.path)} />;
  }

  let list: ReactNode;
  if (yours.length === 0 && !line && !section) {
    list = (
      <div className="flex flex-col items-center gap-1 py-12 text-center">
        <p className="text-control font-medium text-foreground">No skills match.</p>
        <button type="button" onClick={handleClearSearch} className={PageButtons.QUIET_SM}>
          Clear search
        </button>
      </div>
    );
  } else {
    list = (
      <div className="flex flex-col gap-5">
        {yours.length > 0 && (
          <section aria-label="Your skills" className="flex flex-col gap-0.5">
            {yours.map(rowOf)}
          </section>
        )}
        {line && (
          <section aria-label={words.heading} className="flex flex-col gap-0.5">
            <button
              type="button"
              aria-expanded={shown}
              onClick={handleLineClick}
              className="flex h-8 w-full cursor-pointer items-center gap-1.5 rounded-md px-2 text-left text-small font-medium text-muted-foreground outline-none hover:bg-interactive-hover hover:text-foreground focus-visible:bg-interactive-hover"
            >
              <CollapseChevron open={shown} animated />
              {DemoWording.count(wording, builtIn.length)}
            </button>
            {shown && (
              <>
                <p className="px-2 pb-1 text-caption text-passive">{WHAT}</p>
                {builtIn.map(rowOf)}
              </>
            )}
          </section>
        )}
        {section && (
          <section aria-label={words.heading} className="flex flex-col gap-0.5">
            <div className="flex flex-col px-2 pb-1">
              <h5 className="text-small font-medium text-muted-foreground">{words.heading}</h5>
              <p className="text-caption text-passive">{WHAT}</p>
            </div>
            {builtIn.map(rowOf)}
          </section>
        )}
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      <WordingSwitch />
      {reveal === 'settings' && (
        <div className="flex flex-col gap-1.5">
          <p className="text-small text-muted-foreground">In Settings, on a Skills tab:</p>
          <label className="flex cursor-pointer items-center justify-between gap-4 rounded-md border border-border bg-card px-4 py-3">
            <span className="flex min-w-0 flex-col">
              <span className="text-label text-foreground">Show {words.many} on the Skills page</span>
              <span className="text-control text-muted-foreground">{WHAT} You can read them there, but not remove them.</span>
            </span>
            <Checkbox checked={shown} onCheckedChange={handleCheckedChange} />
          </label>
        </div>
      )}
      <div className="flex h-[460px] overflow-hidden rounded-[10px] border border-border bg-background">
        <div className="min-w-0 flex-1 overflow-y-auto [scrollbar-color:var(--color-scrollbar)_transparent] [scrollbar-width:thin]">
          <div className="mx-auto flex max-w-[560px] flex-col gap-5 px-4 pt-5 pb-6">
            <header className="flex items-start justify-between gap-4 px-2">
              <div className="flex min-w-0 flex-col gap-1">
                <h4 className="text-heading text-foreground">Skills</h4>
                <p className="text-control text-pretty text-muted-foreground">
                  Skills you've found on this computer, each a folder with a SKILL.md in it.
                </p>
              </div>
              <div className="flex shrink-0 items-center gap-1">
                {reveal === 'checkbox' && (
                  <label className="flex cursor-pointer items-center gap-2 pr-2 text-small whitespace-nowrap text-muted-foreground">
                    <Checkbox checked={shown} onCheckedChange={handleCheckedChange} />
                    {words.short}
                  </label>
                )}
                <ToolbarSearch query={query} onQueryChange={setQuery} />
                {reveal === 'menu' && <ShowMenu label={words.heading} shown={shown} onShownChange={handleShownChange} />}
                <button type="button" onClick={ignore} className={PageButtons.PRIMARY_SM}>
                  Add skills
                </button>
              </div>
            </header>
            {list}
          </div>
        </div>
        {selected && <DemoDetails key={selected.path} skill={selected} onClose={handleClose} />}
      </div>
    </div>
  );
}
