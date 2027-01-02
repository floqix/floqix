import type { ChatMessage } from '@/lib/bridge';
import { SampleImages } from './sampleImages';

// What Claude answered. Its images are named for their files, and get their URLs once they're drawn
// (see SampleChat).
const REPLY = `The Next watering column was narrower than its dates. It's now as wide as the longest one, and on a phone the date goes under the bed's name:

| Before | After |
| --- | --- |
| ![Before](before.png) | ![After](after.png) |`;

// The conversation that every demo opens on: a message with three screenshots, and Claude's reply
// with two.
export class SampleConversation {
  static readonly MESSAGES: ChatMessage[] = [
    {
      role: 'user',
      text: "The dates in the plan run into each other. It's the same on my phone. Can you fix it?",
      files: SampleImages.SENT.map(({ name, url }) => ({ name, size: 1, path: `/garden/${name}`, preview: url })),
      restored: true,
    },
    { role: 'claude', text: REPLY, workedMs: 94_000, steps: [], restored: true },
  ];
}
