import { MapCard } from './mapCard';

// A subagent's card, over the map (see AgentCard), by its call's ID.
export class AgentMapCard extends MapCard {
  readonly id: string;

  constructor(id: string) {
    super();
    this.id = id;
  }
}
