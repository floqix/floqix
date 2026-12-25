import type { Interaction } from '@/lib/interfaces/Interaction';
import { ListReader } from '@/lib/listReader';
import type { TimedEvent } from './interfaces/TimedEvent';

// An interaction as its slowest event has it, before its time is split into its parts
// (see InteractionParts).
export type TimedInteraction = Omit<Interaction, 'inputDelay' | 'processingDuration' | 'presentationDelay'>;

// What an interaction's time went on, worked out from the events around it (see
// PagePerformance.measures).
export class InteractionParts {
  // The browser rounds an event's duration to 8ms, so the frames of events drawn together
  // can differ by that much.
  private static readonly ROUNDING_MS = 8;

  // An interaction's time in its parts (see Interaction), from the events kept that ran
  // from when it happened until the frame that showed it: input delay until the first of
  // them started, processing them all, and presentation delay for the rest.
  static of(interaction: TimedInteraction, events: TimedEvent[]): Interaction {
    const paint = interaction.at + interaction.ms + InteractionParts.ROUNDING_MS;
    const reader = new ListReader(events);
    // To the first of the events kept whose listeners started at or after it, as they're
    // kept in the order they ran.
    reader.skipSortedWhile((event) => event.start < interaction.at);
    const ran = reader.nextWhile((event) => event.start <= paint).filter((event) => event.end <= paint);
    const inputDelay = ran.length > 0 ? ran[0].start - interaction.at : 0;
    const processing = ran.reduce((sum, event) => sum + (event.end - event.start), 0);
    const processingDuration = Math.max(0, Math.min(processing, interaction.ms - inputDelay));
    return { ...interaction, inputDelay, processingDuration, presentationDelay: Math.max(0, interaction.ms - inputDelay - processingDuration) };
  }
}
