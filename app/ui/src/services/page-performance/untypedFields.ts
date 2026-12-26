// The fields of what the browser gives that TypeScript's types for the page don't have yet,
// such as a long animation frame's (see FrameEntry), each checked as it's read.
export class UntypedFields {
  // The number that field of value holds, or 0 when it isn't there or is something else.
  static numberIn(value: unknown, field: string): number {
    const found: unknown = typeof value === 'object' && value !== null ? Reflect.get(value, field) : undefined;
    return typeof found === 'number' ? found : 0;
  }

  // The text that field of value holds, or '' when it isn't there or is something else.
  static textIn(value: unknown, field: string): string {
    const found: unknown = typeof value === 'object' && value !== null ? Reflect.get(value, field) : undefined;
    return typeof found === 'string' ? found : '';
  }
}
