import { HangLogEvent } from './hangLogEvent.main.ts';

// The page's process has gone, such as because it crashed, ran out of memory or was ended.
export class RendererProcessGoneEvent extends HangLogEvent {}
