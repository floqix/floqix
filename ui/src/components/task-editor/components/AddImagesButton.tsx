import { useRef, type ChangeEvent } from 'react';
import { AddButton } from '@/components/common/AddButton';
import { TaskImages } from '@/components/task-editor/lib/taskImages';

// The + at a task's foot, as under the chat's text box, which opens the system's file
// picker on images and hands the ones you pick, any number, to onAdd.
interface AddImagesButtonProps {
  onAdd: (files: File[]) => void;
}

export function AddImagesButton({ onAdd }: AddImagesButtonProps) {
  const pickerRef = useRef<HTMLInputElement>(null);

  function handleClick() {
    pickerRef.current?.click();
  }

  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    onAdd(Array.from(event.target.files ?? []));
    // Emptied, so picking the same file again still counts as a change.
    event.target.value = '';
  }

  return (
    <>
      <input ref={pickerRef} type="file" multiple hidden accept={TaskImages.TYPES.join(',')} onChange={handleChange} />
      <AddButton label="Add images" title="Add images" onClick={handleClick} />
    </>
  );
}
