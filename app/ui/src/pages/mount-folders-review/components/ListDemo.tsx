import { AddContainerFlow } from './AddContainerFlow';
import { DemoFrame } from './DemoFrame';
import { FolderList } from './FolderList';
import { RecreateNote } from './RecreateNote';

// Option A: Folders, a list of any number of them, at the top of the step that starts the container
// (FolderList), before the command that starts it on a remote host, which names them. On your local
// machine, the container waits while you add one, and is recreated with one you add after it started,
// once you say so where Claude is working in it.
export function ListDemo() {
  return (
    <DemoFrame hint="Add a folder in the step that starts the container, or go on without one.">
      {(container) => (
        <AddContainerFlow
          container={container}
          beforeStart={
            <div className="flex flex-col gap-3 pb-1">
              <FolderList container={container} />
              {container.asksToStart() && <RecreateNote container={container} />}
            </div>
          }
        />
      )}
    </DemoFrame>
  );
}
