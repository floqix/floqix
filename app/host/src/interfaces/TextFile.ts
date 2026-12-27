// What a file holds (text), or why that can't be said (unavailable): there's no such file
// (not-found), it's bigger than the app compares (too-big), it isn't text (not-text), or it can't
// be read, as a folder can't, nor a file that you may not read (unreadable). It has one or the
// other (see TextFiles).
export interface TextFile {
  text?: string;
  unavailable?: string;
}
