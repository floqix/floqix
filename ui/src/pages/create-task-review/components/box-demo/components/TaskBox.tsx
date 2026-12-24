import { useRef, type ChangeEvent, type FormEvent, type KeyboardEvent, type MouseEvent } from 'react';
import { DropdownMenu } from 'radix-ui';
import { Folder, FolderOff } from '@mynaui/icons-react';
import { PickerMenu } from '@/components/claude-input/components/text-box/components/picker-menu/PickerMenu';
import { MenuStyles } from '@/components/common/menuStyles';
import type { DemoTasks } from '@/pages/create-task-review/lib/demoTasks';
import { SampleTasks } from '@/pages/create-task-review/lib/sampleTasks';

// Create task, where the chat's box has its round send button: the same 28px near-black
// button, as wide as its words, round at its ends as a permission question's Allow once is.
const CREATE =
  'inline-flex h-7 shrink-0 cursor-pointer items-center justify-center rounded-full border border-button-edge bg-button px-3 text-small whitespace-nowrap text-on-dark shadow-control outline-none transition-[background-color,border-color,color,box-shadow,opacity] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] select-none [--button-color:var(--color-primary)] hover:bg-button-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring active:bg-button-active motion-reduce:transition-none';

// A row of the project menu, with the 7% fill of what's picked on the one picked.
const PICK_ROW = `${MenuStyles.ROW} ${MenuStyles.ROW_GREY} data-[state=checked]:bg-interactive-active data-[state=checked]:text-foreground data-[state=checked]:[&_svg]:text-foreground`;

// The box a task is written in, in D, drawn as the chat's text box and in its place, at
// the foot of the page: you write a task as you'd write Claude a message, its first line
// its name and the rest its description, pick its project in the row under the text, and
// press Create task. Enter does the same and Shift+Enter starts a line, as in a chat. The
// box then empties for the next task, with the cursor in it and the project still picked.
// What's written stays while you're elsewhere (demo), as a chat keeps what you're writing.
//
// Its look is the chat's box: white, with a hairline and 18px corners, its text growing to
// ten lines before it scrolls. In the row, the project is a quiet button that opens a menu
// upwards, as the model's is, and before Create task a note in 11px light grey says what
// the first line is, there all along, as a placeholder would go once you type.
interface TaskBoxProps {
  demo: DemoTasks;
}

export function TaskBox({ demo }: TaskBoxProps) {
  const textRef = useRef<HTMLTextAreaElement>(null);
  const project = SampleTasks.PROJECTS.find((each) => each.id === demo.draft().projectId);
  const Icon = project ? Folder : FolderOff;

  function handleChange(event: ChangeEvent<HTMLTextAreaElement>) {
    demo.writeBox(event.target.value);
  }

  function handleKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key !== 'Enter' || event.shiftKey || event.nativeEvent.isComposing) return;
    event.preventDefault();
    demo.createFromBox();
  }

  // Radix hands back the value of the row picked: "none" or a project's ID.
  function handleProjectChange(value: string) {
    demo.write({ projectId: value === 'none' ? null : Number(value) });
  }

  // A press on the box around the text puts the cursor in it, as in a chat.
  function handleMouseDown(event: MouseEvent<HTMLFormElement>) {
    const target = event.target;
    if (!(target instanceof Element) || !event.currentTarget.contains(target) || target.closest('textarea, button')) return;
    event.preventDefault();
    textRef.current?.focus();
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    demo.createFromBox();
    textRef.current?.focus();
  }

  return (
    <form onSubmit={handleSubmit} onMouseDown={handleMouseDown} className="cursor-text rounded-2xl border bg-card">
      <textarea
        ref={textRef}
        aria-label="New task"
        value={demo.box()}
        onChange={handleChange}
        onKeyDown={handleKeyDown}
        placeholder="Write down a task for Claude"
        className="mx-3 mt-3 block max-h-[calc(10lh+16px)] w-[calc(100%-24px)] resize-none bg-transparent px-4 py-2 text-prompt text-foreground outline-none field-sizing-content [scrollbar-color:var(--color-scrollbar)_transparent] [scrollbar-gutter:stable] [scrollbar-width:thin] placeholder:text-muted-foreground"
      />
      <div className="@container flex items-center gap-3 px-3 pb-3">
        <div className="flex min-w-0 flex-1 items-center pl-1.5">
          <PickerMenu
            button={
              <>
                <Icon size={14} aria-hidden="true" className="shrink-0" />
                <span className="min-w-0 truncate">{project?.name ?? 'No project'}</span>
              </>
            }
            label={`Project: ${project?.name ?? 'No project'}`}
            title="The project the task is for"
          >
            <DropdownMenu.RadioGroup value={project ? String(project.id) : 'none'} onValueChange={handleProjectChange} className="flex flex-col gap-px">
              <DropdownMenu.RadioItem value="none" className={PICK_ROW}>
                <FolderOff size={15} aria-hidden="true" />
                No project
              </DropdownMenu.RadioItem>
              <DropdownMenu.Separator className={MenuStyles.SEPARATOR} />
              {SampleTasks.PROJECTS.map((each) => (
                <DropdownMenu.RadioItem key={each.id} value={String(each.id)} className={PICK_ROW}>
                  <Folder size={15} aria-hidden="true" />
                  <span className="min-w-0 flex-1 truncate">{each.name}</span>
                </DropdownMenu.RadioItem>
              ))}
            </DropdownMenu.RadioGroup>
          </PickerMenu>
        </div>
        <span className="truncate text-caption text-passive">The first line is its name</span>
        <button type="submit" className={CREATE}>
          Create task
        </button>
      </div>
    </form>
  );
}
