import { useId, useState, type ChangeEvent } from 'react';
import { MountedFolder } from '../../../../../host/src/host/container/mountedFolder';
import { AdvancedToggle } from '@/components/common/AdvancedToggle';
import { FormStyles } from '@/components/common/lib/formStyles';

// A container's Advanced settings, under its host's address and port in the first step of
// setting it up (HostSetupSteps), as the user asked: one text field, for the host's folder to
// mount in the container (mount), in line with the word above it, past the chevron. It's
// collapsed until you open it, and then says the folder, if there's one. As the user asked, the
// folder is always mounted in the same place, which the hint says, and nothing looks for it on
// the host until the container is created with it. What's wrong with its path alone (problem)
// takes the hint's place, in red, and keeps Advanced open. Each change goes to onMountChange.
interface ContainerAdvancedSectionProps {
  mount: string;
  problem?: string;
  onMountChange: (mount: string) => void;
}

export function ContainerAdvancedSection({ mount, problem, onMountChange }: ContainerAdvancedSectionProps) {
  const mountId = useId();
  const [open, setOpen] = useState(false);
  const shown = open || problem !== undefined;
  const folder = mount.trim();

  function handleToggle() {
    setOpen(!shown);
  }

  function handleMountChange(event: ChangeEvent<HTMLInputElement>) {
    onMountChange(event.target.value);
  }

  return (
    <div className="flex flex-col gap-1">
      <AdvancedToggle open={shown} summary={folder ? `Mounts ${folder}` : undefined} onToggle={handleToggle} />
      {shown && (
        <div className="flex animate-in flex-col gap-1.5 pb-1 pl-[22px] duration-150 fade-in-0 motion-reduce:animate-none">
          <label htmlFor={mountId} className={FormStyles.LABEL}>
            Folder to mount
          </label>
          <input
            id={mountId}
            value={mount}
            onChange={handleMountChange}
            autoComplete="off"
            spellCheck={false}
            placeholder="Absolute path on the host"
            aria-invalid={problem ? true : undefined}
            aria-describedby={`${mountId}-note`}
            className={FormStyles.FIELD}
          />
          <p id={`${mountId}-note`} className={problem ? FormStyles.PROBLEM : FormStyles.HINT}>
            {problem ?? `Mounted in the container at ${MountedFolder.TARGET}, where Claude can read and change its files.`}
          </p>
        </div>
      )}
    </div>
  );
}
