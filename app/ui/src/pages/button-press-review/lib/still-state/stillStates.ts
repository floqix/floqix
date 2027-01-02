import { StillState } from './stillState';

// Each StillState, in the order that a click goes through them.
export class StillStates {
  static readonly AT_REST = new StillState('At rest', false, false, false);
  static readonly POINTED_AT = new StillState('Pointed at', true, false, false);
  static readonly PRESSED = new StillState('Pressed', false, true, false);
  static readonly JUST_AFTER = new StillState('Just after', true, false, true);
}
