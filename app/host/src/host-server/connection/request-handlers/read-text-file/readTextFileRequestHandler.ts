// Reads a file that Claude asks to write, as text (see TextFiles.read).
import { TextFiles } from '../../../../text-files/textFiles.ts';
import { RequestHandler } from '../requestHandler.ts';
import type { RequestInput } from '../requestInput.ts';
import { ReadTextFileRequestInput } from './readTextFileRequestInput.ts';
import { ReadTextFileRequestOutput } from './readTextFileRequestOutput.ts';

export class ReadTextFileRequestHandler extends RequestHandler {
  isMatch(given: RequestInput) {
    return given.method === 'readTextFile';
  }

  handle(given: RequestInput) {
    const input = new ReadTextFileRequestInput(given);
    return new ReadTextFileRequestOutput(TextFiles.read(input.file, input.folder));
  }
}
