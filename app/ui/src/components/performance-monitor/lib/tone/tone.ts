// How a figure on the Performance page reads (see MonitorTones): as it should be
// (NormalTone), worth a look (WarnTone) or the likely cause of a slow app (BadTone), each
// with the colour of a figure that reads so, and how bad it is, for the worst of several.
export abstract class Tone {
  // The class of a figure's colour, written out in full, as Tailwind only finds those.
  abstract readonly textClass: string;
  // How bad it reads, from 0 for as it should be, so the worst of several is the highest.
  abstract readonly rank: number;
}
