import { HangLogEvent } from './hangLogEvent.main.ts';

// The main process hung: for a while it did one thing, and nothing else, such as answering the page
// (see EventLoopDelays).
export class MainProcessHangEvent extends HangLogEvent {}
