// What a host's page says while its host server (version) is from before the health checks, so
// that most of them weren't run: why, and the update that puts that right (update, onUpdate).
interface OutdatedNoteProps {
  version: string;
  update: string;
  onUpdate: () => void;
}

export function OutdatedNote({ version, update, onUpdate }: OutdatedNoteProps) {
  function handleUpdate() {
    onUpdate();
  }

  return (
    <>
      Its host server, version {version}, is from before health checks.{' '}
      <button
        type="button"
        onClick={handleUpdate}
        className="cursor-pointer rounded-sm text-link underline decoration-link-underline underline-offset-2 outline-none hover:text-link-hover focus-visible:outline-2 focus-visible:outline-ring"
      >
        Update to {update}
      </button>{' '}
      to have it check the rest.
    </>
  );
}
