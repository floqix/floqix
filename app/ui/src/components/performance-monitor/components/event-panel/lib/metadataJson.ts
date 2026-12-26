// Its import comes by its path rather than through @/, and with its extension, so the test
// beside this file, which Node runs, can load it.
import type { BusEventListing } from '../../../../../lib/bridge.ts';

// An event's metadata as JSON, with a line to each field.
export class MetadataJson {
  // The JSON, as you copy it.
  static text(metadata: BusEventListing['metadata']) {
    return JSON.stringify(metadata, null, 2);
  }

  // Its lines, in pieces that a component can draw apart, a field's name in another colour than its
  // value: what each is indented by, the name of the field it starts, if it starts one, and the
  // rest.
  static lines(metadata: BusEventListing['metadata']) {
    return MetadataJson.text(metadata)
      .split('\n')
      .map((line) => {
        const [, indent = '', name = '', rest = ''] = /^(\s*)("(?:[^"\\]|\\.)*":)?(.*)$/.exec(line) ?? [];
        return { indent, name, rest };
      });
  }
}
