import { HangLogEvent } from './hangLogEvent.main.ts';

// The page hung: a click or a key took long to show, or a frame would have kept one waiting that long
// (see PageHangs). Its details are what the page reported (see PageHangReport), with what the main
// process and the system did meanwhile.
export class PageHangEvent extends HangLogEvent {}
