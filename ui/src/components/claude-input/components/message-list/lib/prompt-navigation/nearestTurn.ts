import type { TurnPlace } from '../interfaces/TurnPlace.ts';

// Which of the messages you sent, each of which starts a turn, is closest to what the
// conversation shows, above it or below, given where each is in the list (places, in
// order; see TurnPlaces). The answer is its place among them, or -1 when there's none.
export class NearestTurn {
  // How much of a message can be left under the list's top edge, where it has all but
  // faded out (see EdgeFade), for it to count as out of view.
  private static readonly FADED_PX = 16;
  // A message this far under where it was to go counts as there, as the list can land a
  // fraction of a pixel short.
  private static readonly PARKED_PX = 2;

  // The last message that has gone out of view above, with the list scrolled down to top.
  static above(places: TurnPlace[], top: number) {
    return places.findLastIndex((place) => place.bottom <= top + NearestTurn.FADED_PX);
  }

  // The first message under line, where going to one puts it.
  static below(places: TurnPlace[], line: number) {
    return places.findIndex((place) => place.top > line + NearestTurn.PARKED_PX);
  }
}
