import type { DemoEvent } from './interfaces/DemoEvent';

// An event's metadata as JSON, in pieces that a component can draw apart, a field's name in another
// colour than its value.
export class MetadataJson {
  // The fields, for JSON that runs on along a line: each one's name with its colon, and its value,
  // with the comma after it.
  static fields(metadata: DemoEvent['metadata']) {
    return Object.entries(metadata).map(([name, value], index, all) => ({
      name: `${JSON.stringify(name)}:`,
      value: `${JSON.stringify(value, null, 1).replace(/\n\s*/g, ' ')}${index < all.length - 1 ? ',' : ''}`,
    }));
  }

  // The lines, for JSON with a line to each field: what each is indented by, the name of the field
  // it starts, if it starts one, and the rest.
  static lines(metadata: DemoEvent['metadata']) {
    return JSON.stringify(metadata, null, 2)
      .split('\n')
      .map((line) => {
        const [, indent = '', name = '', rest = ''] = /^(\s*)("(?:[^"\\]|\\.)*":)?(.*)$/.exec(line) ?? [];
        return { indent, name, rest };
      });
  }
}
