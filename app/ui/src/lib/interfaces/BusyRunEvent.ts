// The event that tells the page whether the tab's claude has work under way (see
// RunEvent), each time that changes (busy).
export interface BusyRunEvent {
  type: 'busy';
  busy: boolean;
}
