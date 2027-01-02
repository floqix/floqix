// Where new IDs for one kind of thing come from: numbers handed out one after another,
// none of them twice, such as each call's to the page, which its answer comes back with
// (see DevTools).
export class IdSource {
  // The ID the next new one gets.
  private next = 1;

  // An ID that hasn't been handed out before.
  newId() {
    const id = this.next;
    this.next += 1;
    return id;
  }
}
