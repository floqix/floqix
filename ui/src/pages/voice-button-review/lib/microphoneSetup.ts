// What the box says before the microphone can listen: that a speech model has to download
// first (offer), that it's downloading or has downloaded (ready), or that there's no
// microphone.
export type SetupNote = 'offer' | 'downloading' | 'ready' | 'no-microphone';

// What a demo's microphone still needs before it can listen: a microphone, or, the first time
// anyone dictates, the speech model, whose download the demos only pretend to do. It calls
// onChange as what it says changes.
export class MicrophoneSetup {
  // How big the model's download is, in MB: what the two models tried on this computer that
  // did best take together.
  static readonly MODEL_SIZE = 150;

  // How long the pretend download takes, and how often it says how far it has come, in ms.
  private static readonly DOWNLOAD_TAKES = 3500;
  private static readonly SAY_EVERY = 100;

  private readonly onChange: () => void;
  private shown: SetupNote | undefined;
  private hasMicrophone = true;
  private hasModel = true;
  private downloadStartedAt = 0;
  private timer: ReturnType<typeof setInterval> | undefined;

  constructor(onChange: () => void) {
    this.onChange = onChange;
  }

  // What the box says about it now, if anything.
  note() {
    return this.shown;
  }

  // Starts over on a computer that has a microphone and the speech model, or lacks one.
  startOver(has: { microphone: boolean; model: boolean }) {
    clearInterval(this.timer);
    this.hasMicrophone = has.microphone;
    this.hasModel = has.model;
    this.shown = undefined;
  }

  // Whether the microphone can listen now. If it can't, the box says what it needs.
  canListen() {
    if (!this.hasMicrophone) this.show('no-microphone');
    else if (this.hasModel) this.show(undefined);
    else if (this.shown !== 'downloading') this.show('offer');
    return this.hasMicrophone && this.hasModel;
  }

  // How much of the model has come, in MB.
  downloaded() {
    const through = (performance.now() - this.downloadStartedAt) / MicrophoneSetup.DOWNLOAD_TAKES;
    return Math.min(MicrophoneSetup.MODEL_SIZE, Math.round(MicrophoneSetup.MODEL_SIZE * through));
  }

  readonly download = () => {
    this.downloadStartedAt = performance.now();
    this.timer = setInterval(this.follow, MicrophoneSetup.SAY_EVERY);
    this.show('downloading');
  };

  // Closes what the box says, which stops a download.
  readonly close = () => {
    clearInterval(this.timer);
    this.show(undefined);
  };

  private readonly follow = () => {
    if (this.downloaded() < MicrophoneSetup.MODEL_SIZE) {
      this.onChange();
      return;
    }
    clearInterval(this.timer);
    this.hasModel = true;
    this.show('ready');
  };

  private show(note: SetupNote | undefined) {
    this.shown = note;
    this.onChange();
  }
}
