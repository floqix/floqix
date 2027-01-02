import { HangLogEvent } from './hangLogEvent.main.ts';

// The page responds again, after a PageUnresponsiveEvent.
export class PageResponsiveEvent extends HangLogEvent {}
