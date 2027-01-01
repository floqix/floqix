import { useId, useState, type ChangeEvent, type ClipboardEvent, type DragEvent, type FormEvent, type KeyboardEvent, type ReactNode } from 'react';
import { ChevronLeft } from '@mynaui/icons-react';
import { FileDrop } from '@/components/common/lib/fileDrop';
import { PageButtons } from '@/components/common/lib/pageButtons';
import type { Project } from '@/lib/bridge';
import { ColumnArea } from '@/lib/columnArea';
import { CustomizationStore } from '@/lib/customization-store/customizationStore';
import { TaskFields } from '@/lib/task-fields/taskFields';
import { AddImagesButton } from './components/AddImagesButton';
import { DescriptionEditor } from './components/description-editor/DescriptionEditor';
import { ProjectField } from './components/project-field/ProjectField';
import { SkillList } from './components/SkillList';
import { TaskImageTile } from './components/task-image-tile/TaskImageTile';
import { DescriptionCursor } from './lib/descriptionCursor';
import { SkillReferences } from './lib/skill-references/skillReferences';
import { SkillToShow } from './lib/skillToShow';
import type { TaskImages } from './lib/taskImages';
import type { TaskText } from './lib/taskText';

// What a name matches unless it's only spaces, in a pattern attribute's own syntax.
const NOT_BLANK = '.*\\S.*';

// What a task is written in, in the chat's place, which a task's page (TaskPage) and the
// page New task opens (NewTaskPage) are drawn with: what the page is (label), such as
// "Task", with what it says of the task after it, if anything, in small grey, on one line,
// then the task's name as the page's heading, typed straight into,
// the project it's for under it (ProjectField: the one of projects whose ID is projectId,
// or none when it's left out), and under a line its description, which grows as you write. Enter in
// the name goes on to the description. The name and the description are kept as text says
// (see TaskText), its images as images does (see TaskImages), and the project goes to
// onProjectChange as you pick it. It opens with the cursor at the end of the name or the
// description (startsInDescription), ready to type on, which also shows that the fields, which have
// no box, can be typed in. Each skill the description names is a chip in its text (see
// DescriptionEditor), checked against the skills a session on the task would have in its
// project (see CustomizationStore), and listed under it (SkillList). Tasks, over it, goes
// back to the Tasks page (onBack). note is what the page says across from Tasks, and foot
// holds the buttons it ends in, if it has any, across from the + that adds images
// (AddImagesButton).
//
// Under the project are the skills, MCP servers and plugins it gives Claude, unless Claude
// has started on the task (started), as its session is then running with what it has.
//
// Images are added as in the chat, as the user picked from a design review: pasted, dropped
// anywhere on the page, or picked with the +. They show as tiles over the description
// (TaskImageTile), with what couldn't be added in red under them.
//
// A task needs a name. In a form, as on the page New task opens, submitting it without one
// asks for it instead, in red under the name, with the cursor there, until you type one.
//
// Its look: Tasks is a quiet button with a chevron before it, in a 40px bar across the
// top, 8px in, with the note at its other end, 16px in. Under it, the page scrolls on its
// own, with a thin scrollbar, in the panel's column (centre-column), which stays put as
// the panels beside it change (see ColumnArea.ref) and whose whole width it takes, as a
// chat does, 32px from the bar. The name is in the pages' 21px semibold heading, with
// "Task name" in light grey while it's empty, 6px under the label; the project is on a row
// of its own, with its 28px button; and the description is in the 14px body text, ten lines
// tall at least, with its placeholder in light grey. They're 20px apart, with a hairline
// under the project, and the images, 8px apart, between that and the description. The
// fields have no box, so the page reads as the task itself; text is
// selected in the light selection blue, as a renamed session's name is. The list of
// skills is 20px under the description. While files are
// dragged over the page, it takes in a little of the accent blue (drop-target), as the
// chat's text box does. The foot is a bar 20px under the description, with a hairline
// over it, the + at its left and the buttons at its right, 8px apart, as a dialog has
// them. It stays at the page's bottom edge while a long description scrolls behind it, and
// the line you type on stays clear of it.
interface TaskEditorProps {
  label: ReactNode;
  text: TaskText;
  images: TaskImages;
  projects: Project[];
  projectId?: number;
  startsInDescription: boolean;
  started?: boolean;
  note?: ReactNode;
  foot?: ReactNode;
  onProjectChange: (projectId?: number) => void;
  onBack: () => void;
}

export function TaskEditor({ label, text, images, projects, projectId, startsInDescription, started = false, note, foot, onProjectChange, onBack }: TaskEditorProps) {
  const problemId = useId();
  const descriptionCursor = DescriptionCursor.useDescriptionCursor(startsInDescription);
  const [nameMissing, setNameMissing] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [skillToShow, setSkillToShow] = useState<SkillToShow>();
  const project = projects.find((each) => each.id === projectId);
  const customizations = CustomizationStore.useCustomizationStore(project);
  const whereLabel = project ? `in ${project.name}` : 'outside a project';
  const references = SkillReferences.in(text.description(), customizations.knownSkills());

  function handleNameChange(event: ChangeEvent<HTMLInputElement>) {
    setNameMissing(false);
    text.type({ name: event.target.value });
  }

  // Enter goes on to the description, but for one that ends a word in an input method, as
  // for Japanese.
  function handleNameKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key !== 'Enter' || event.nativeEvent.isComposing) return;
    event.preventDefault();
    descriptionCursor.toEnd();
  }

  // The form was submitted without a name. The browser would say so in a bubble of its own.
  function handleNameInvalid(event: FormEvent<HTMLInputElement>) {
    event.preventDefault();
    event.currentTarget.focus();
    setNameMissing(true);
  }

  function handleDescriptionChange(description: string) {
    text.type({ description });
  }

  // Leaving a field hands on what was typed in it at once, before whatever took the focus
  // goes on, such as a click on another row of the sidebar.
  function handleBlur() {
    text.leave();
  }

  function showSkill(name: string) {
    setSkillToShow(new SkillToShow(name));
  }

  function addImages(files: File[]) {
    images.add(files, window.files.saveTaskImage);
  }

  // Pasting files adds them, wherever the cursor is on the page, and a copy that holds text
  // as well, as from Excel or Word, pastes its text too, as in the chat's text box.
  function handlePaste(event: ClipboardEvent<HTMLDivElement>) {
    const files = Array.from(event.clipboardData.files);
    if (files.length === 0) return;
    if (!event.clipboardData.types.includes('text/plain')) event.preventDefault();
    addImages(files);
  }

  // Only a drag that carries files can be dropped here (see FileDrop.hasFiles).
  function handleDragOver(event: DragEvent<HTMLDivElement>) {
    if (!FileDrop.hasFiles(event.dataTransfer)) return;
    event.preventDefault();
    setDragging(true);
  }

  // Moving from one part of the page to another leaves the first, but not the page.
  function handleDragLeave(event: DragEvent<HTMLDivElement>) {
    if (event.relatedTarget instanceof Node && event.currentTarget.contains(event.relatedTarget)) return;
    setDragging(false);
  }

  function handleDrop(event: DragEvent<HTMLDivElement>) {
    setDragging(false);
    if (!FileDrop.hasFiles(event.dataTransfer)) return;
    event.preventDefault();
    addImages(FileDrop.files(event.dataTransfer));
  }

  function handleBack() {
    onBack();
  }

  return (
    <div
      tabIndex={-1}
      onPaste={handlePaste}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      className={`flex h-full min-h-0 flex-col rounded-[inherit] outline-none ${dragging ? 'bg-drop-target' : ''}`}
    >
      <div className="flex h-10 shrink-0 items-center justify-between pr-4 pl-2">
        <button type="button" onClick={handleBack} className={PageButtons.QUIET_SM}>
          <ChevronLeft size={14} aria-hidden="true" />
          Tasks
        </button>
        {note}
      </div>
      <div
        ref={ColumnArea.ref}
        className="min-h-0 flex-1 scroll-pb-16 overflow-y-auto pr-8.5 pl-4 [scrollbar-color:var(--color-scrollbar)_transparent] [scrollbar-gutter:stable] [scrollbar-width:thin]"
      >
        <div className="centre-column flex flex-col pt-8">
          <div className="flex flex-col gap-5">
            <div className="flex flex-col gap-1.5">
              <p className="flex min-w-0 gap-1 text-small font-medium text-muted-foreground">{label}</p>
              <input
                autoFocus={!startsInDescription}
                required
                pattern={NOT_BLANK}
                aria-label="Name"
                aria-invalid={nameMissing}
                aria-describedby={nameMissing ? problemId : undefined}
                value={text.name()}
                onChange={handleNameChange}
                onKeyDown={handleNameKeyDown}
                onInvalid={handleNameInvalid}
                onBlur={handleBlur}
                maxLength={TaskFields.MAX_NAME}
                autoComplete="off"
                placeholder="Task name"
                className="w-full min-w-0 appearance-none border-0 bg-transparent p-0 text-heading text-foreground outline-none selection:bg-selection selection:text-foreground placeholder:text-passive"
              />
              {nameMissing && (
                <p id={problemId} role="alert" className="text-small-relaxed text-destructive">
                  Give the task a name.
                </p>
              )}
            </div>
            <ProjectField
              projects={projects}
              projectId={projectId}
              customizations={customizations}
              showsCustomizations={!started}
              references={references}
              onChange={onProjectChange}
              onShowSkill={showSkill}
            />
            <div className="h-px bg-divider" />
            {images.list().length > 0 && (
              <ul aria-label="Images" className="flex flex-wrap gap-2">
                {images.list().map((image) => (
                  <TaskImageTile key={image.path} image={image} onRemove={(removed) => images.remove(removed)} />
                ))}
              </ul>
            )}
            {images.problem() && (
              <p role="alert" className="text-small-relaxed text-destructive">
                {images.problem()}
              </p>
            )}
            <DescriptionEditor
              description={text.description()}
              customizations={customizations}
              whereLabel={whereLabel}
              cursor={descriptionCursor}
              skillToShow={skillToShow}
              onChange={handleDescriptionChange}
              onLeave={handleBlur}
            />
            <SkillList customizations={customizations} references={references} whereLabel={whereLabel} onShowSkill={showSkill} />
          </div>
          <div
            className={`sticky bottom-0 mt-5 flex items-center gap-2 border-t border-divider py-3 ${dragging ? 'bg-drop-target' : 'bg-background'}`}
          >
            <div className="flex-1">
              <AddImagesButton onAdd={addImages} />
            </div>
            {foot}
          </div>
        </div>
      </div>
    </div>
  );
}
