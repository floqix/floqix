import type { ChannelTraffic } from '../../../../lib/bridge.ts';

// A channel's messages for the Performance page: how many came a second between two
// readings (perSecond), how many since a starting point (count), and the main
// process's time on each since then, on average, all busy (busyMs) and until answered
// (answerMs), in ms.
export interface ChannelRow {
  channel: string;
  direction: ChannelTraffic['direction'];
  perSecond: number;
  count: number;
  busyMs: number;
  answerMs: number;
}
