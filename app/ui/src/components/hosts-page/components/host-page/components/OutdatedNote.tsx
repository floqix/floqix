import type { HostVersion } from '@/lib/bridge';

// What a host's page says while the host server there (version) is too old to say all that the
// page shows (unsaid; see HostChecks.unsaidBy): anything of its health checks, as one from before
// them is, or what each of them found; and the update that puts that right (update, onUpdate),
// when there's one.
interface OutdatedNoteProps {
  unsaid: 'checks' | 'results';
  version: HostVersion | undefined;
  update: string | undefined;
  onUpdate: () => void;
}

export function OutdatedNote({ unsaid, version, update, onUpdate }: OutdatedNoteProps) {
  const what = version ? `Its host server, version ${version},` : 'Its host server';

  function handleUpdate() {
    onUpdate();
  }

  return (
    <>
      {what} {unsaid === 'checks' ? 'is from before health checks.' : 'says only which checks fail.'}
      {update && (
        <>
          {' '}
          <button
            type="button"
            onClick={handleUpdate}
            className="cursor-pointer rounded-sm text-link underline decoration-link-underline underline-offset-2 outline-none hover:text-link-hover focus-visible:outline-2 focus-visible:outline-ring"
          >
            Update to {update}
          </button>{' '}
          {unsaid === 'checks' ? 'to have it check the rest.' : 'to see what each of them finds.'}
        </>
      )}
    </>
  );
}
