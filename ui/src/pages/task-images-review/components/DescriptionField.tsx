import { useState, type ChangeEvent } from 'react';

// The description as the app draws it today, which grows as you write. The text it starts
// with calls the demo's first image imageName.
interface DescriptionFieldProps {
  imageName: string;
}

export function DescriptionField({ imageName }: DescriptionFieldProps) {
  const [text, setText] = useState(
    `The permission prompt is easy to miss when several sessions are open. Make the waiting session stand out in the sidebar, as in ${imageName}.\n\nDone when I can tell which session needs me without opening it.`,
  );

  function handleChange(event: ChangeEvent<HTMLTextAreaElement>) {
    setText(event.target.value);
  }

  return (
    <textarea
      aria-label="Description"
      value={text}
      onChange={handleChange}
      placeholder="Add a description: what Claude should do, and how you'll know it's done."
      className="min-h-[6lh] w-full resize-none appearance-none border-0 bg-transparent p-0 text-body text-foreground outline-none field-sizing-content selection:bg-selection selection:text-foreground placeholder:text-passive"
    />
  );
}
