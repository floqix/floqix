// How a host is, the local machine too, in the one word that the app shows of it (see
// AvailabilityStatus): healthy, unhealthy, connected, checking, connecting or offline, each a
// class that extends this one. Each reads the same wherever the app shows it, such as on the
// Hosts page and the Projects page: its word, with the colour of the dot before it, green while
// every check passes there, red while something is wrong, and grey while the app can't tell.
// Availabilities has them all, and turns what the app knows of a host as text into one. Node
// runs it too, for the tests, and finds our files by their paths, with .ts.
export abstract class Availability {
  // The text it is, as the app's connection to a host and a host's health say it, such as
  // healthy.
  abstract readonly text: string;
  // Its word, such as Healthy.
  abstract readonly words: string;
  // The class that colours the dot before its word, written out in full, for Tailwind to find.
  abstract readonly dot: string;
}
