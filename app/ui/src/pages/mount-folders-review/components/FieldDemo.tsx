import { AddContainerFlow } from './AddContainerFlow';
import { DemoFrame } from './DemoFrame';
import { FolderField } from './FolderField';
import { RecreateNote } from './RecreateNote';

// Option C: one folder, in a field under the address (FolderField), which goes in the container as
// it's created, or has it recreated.
export function FieldDemo() {
  return (
    <DemoFrame hint="Pick a folder under the address, or leave it empty.">
      {(container) => (
        <AddContainerFlow container={container} underAddress={<FolderField container={container} />} underStart={container.asksToStart() ? <RecreateNote container={container} /> : undefined} />
      )}
    </DemoFrame>
  );
}
