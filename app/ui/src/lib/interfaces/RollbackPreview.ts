// What a rollback would do to the files Claude changed (see FileCheckpoint): the files it
// would restore, each by its path from the session's folder, or by its absolute path when
// it's anywhere else (files, empty when none has changed since); or why none can be
// restored (unavailable), in words that follow "Files can't be restored: ", when only the
// conversation would be rolled back. It has one or the other.
export interface RollbackPreview {
  files?: string[];
  unavailable?: string;
}
