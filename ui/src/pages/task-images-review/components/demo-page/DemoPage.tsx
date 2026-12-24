import { useId, useRef, useState, type ChangeEvent, type ClipboardEvent, type DragEvent, type ReactNode } from 'react';
import { AddButton } from '@/components/common/AddButton';
import { PageButtons } from '@/components/common/lib/pageButtons';
import { ProjectSelect } from '@/components/task-editor/components/ProjectSelect';
import type { Project } from '@/lib/bridge';
import { ImageFiles } from '../../lib/imageFiles';
import type { DemoImage } from '../../lib/interfaces/DemoImage';

const PROJECTS: Project[] = [{ id: 1, name: 'floqix', path: '/floqix', open: true }];

// New task's page as the app draws it (see TaskEditor), with an option's description and
// images in it (children). Images come in the same three ways in every option, as in the
// chat: pasted, dropped anywhere on the page, or picked with the + at the foot. They go to
// onAdd, and a file that isn't one says so over the foot. Paste a sample adds a screenshot
// as a paste would, for trying it with none to hand, and is no part of the design.
interface DemoPageProps {
  children: ReactNode;
  onAdd: (images: DemoImage[]) => void;
}

export function DemoPage({ children, onAdd }: DemoPageProps) {
  const projectFieldId = useId();
  const pickerRef = useRef<HTMLInputElement>(null);
  const [name, setName] = useState('Make the permission prompt easier to spot');
  const [projectId, setProjectId] = useState<number | null>(1);
  const [dragging, setDragging] = useState(false);
  const [problem, setProblem] = useState('');

  function add(files: File[]) {
    setProblem(ImageFiles.problem(files));
    const images = files.filter(ImageFiles.accepts).map(ImageFiles.toImage);
    if (images.length > 0) onAdd(images);
  }

  function handleNameChange(event: ChangeEvent<HTMLInputElement>) {
    setName(event.target.value);
  }

  // Text on the clipboard still pastes as text.
  function handlePaste(event: ClipboardEvent<HTMLDivElement>) {
    const files = Array.from(event.clipboardData.files);
    if (files.length === 0) return;
    if (!event.clipboardData.types.includes('text/plain')) event.preventDefault();
    add(files);
  }

  function handleDragOver(event: DragEvent<HTMLDivElement>) {
    if (!event.dataTransfer.types.includes('Files')) return;
    event.preventDefault();
    setDragging(true);
  }

  function handleDragLeave(event: DragEvent<HTMLDivElement>) {
    if (event.relatedTarget instanceof Node && event.currentTarget.contains(event.relatedTarget)) return;
    setDragging(false);
  }

  function handleDrop(event: DragEvent<HTMLDivElement>) {
    setDragging(false);
    if (!event.dataTransfer.types.includes('Files')) return;
    event.preventDefault();
    add(Array.from(event.dataTransfer.files));
  }

  function handlePick(event: ChangeEvent<HTMLInputElement>) {
    add(Array.from(event.target.files ?? []));
    event.target.value = '';
  }

  function handleAddClick() {
    pickerRef.current?.click();
  }

  function handleSampleClick() {
    setProblem('');
    onAdd([ImageFiles.promptSample()]);
  }

  return (
    <div className="flex flex-col gap-2">
      <div
        onPaste={handlePaste}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={`flex flex-col gap-5 rounded-[12px] border border-border px-4 pt-6 ${dragging ? 'bg-drop-target' : 'bg-background'}`}
      >
        <div className="flex flex-col gap-1.5">
          <p className="text-small font-medium text-muted-foreground">New task</p>
          <input
            aria-label="Name"
            value={name}
            onChange={handleNameChange}
            placeholder="Task name"
            className="w-full min-w-0 appearance-none border-0 bg-transparent p-0 text-heading text-foreground outline-none selection:bg-selection selection:text-foreground placeholder:text-passive"
          />
        </div>
        <div className="flex items-center gap-3">
          <label htmlFor={projectFieldId} className="text-control text-muted-foreground">
            Project
          </label>
          <ProjectSelect id={projectFieldId} projects={PROJECTS} projectId={projectId} onChange={setProjectId} />
        </div>
        <div className="h-px bg-divider" />
        {children}
        {problem && (
          <p role="alert" className="text-small-relaxed text-destructive">
            {problem}
          </p>
        )}
        <div className="flex flex-wrap items-center gap-2 border-t border-divider py-3">
          <input ref={pickerRef} type="file" multiple hidden accept={ImageFiles.ACCEPT} onChange={handlePick} />
          <AddButton label="Add images" title="Add images" onClick={handleAddClick} />
          <span className="flex-1 text-small text-muted-foreground">{dragging ? 'Drop to add' : ''}</span>
          <button type="button" className={PageButtons.SECONDARY_SM}>
            Cancel
          </button>
          <button type="button" className={PageButtons.SECONDARY_SM}>
            Create and start
          </button>
          <button type="button" className={PageButtons.PRIMARY_SM}>
            Create task
          </button>
        </div>
      </div>
      <p className="flex flex-wrap items-center gap-x-1 text-small text-muted-foreground">
        Try it: paste or drop an image, or press +. None to hand?
        <button type="button" onClick={handleSampleClick} className={PageButtons.QUIET_SM}>
          Paste a sample
        </button>
      </p>
    </div>
  );
}
