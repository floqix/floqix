import { HangLogEvent } from './hangLogEvent.main.ts';

// The page hasn't responded to a click or a key for so long, some 15 seconds or more, that Chromium
// takes it to hang. It's published while the page still does, so it's there even when you then end
// the app.
export class PageUnresponsiveEvent extends HangLogEvent {}
