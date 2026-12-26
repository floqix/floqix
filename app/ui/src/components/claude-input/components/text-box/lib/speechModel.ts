import { useEffect, useState } from 'react';
import type { SpeechModelStatus } from '@/lib/bridge';

// The speech model, as the main process knows it (see speechModel.main.ts), for the note
// that offers to download it (SpeechModelNote).
export class SpeechModel {
  // How the model is, kept up to date as it downloads, for the component that calls it, or
  // null until the main process first answers.
  static useSpeechModelStatus() {
    const [status, setStatus] = useState<SpeechModelStatus | null>(null);
    useEffect(() => {
      const stop = window.speech.onModelStatus(setStatus);
      void window.speech.modelStatus().then(setStatus);
      return stop;
    }, []);
    return status;
  }

  static download() {
    void window.speech.downloadModel();
  }

  static cancelDownload() {
    void window.speech.cancelDownload();
  }
}
