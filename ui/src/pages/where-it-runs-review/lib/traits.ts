import { Infinity as InfinityIcon, LockOpen, Power, Shield } from '@mynaui/icons-react';
import type { Trait } from './interfaces/Trait';
import { RunWords } from './runWords';

// What each way of running means, as icons, sentences and tags (see Trait), the same in
// every demo, and two things for each way, always in the same order, as design systems
// ask of options to compare: first whether its sessions keep running, as in a container
// or on a host (infinity), or stop when you close Floqix (a power button); then what
// Claude can reach, only the container (a shield), or the whole computer, this one or the
// host (an open lock). The icons are all grey, as neither isolation nor full access is
// the better one: each suits other work.
export class Traits {
  static readonly STOPS: Trait = { Icon: Power, meaning: RunWords.STOPS, tag: RunWords.STOPS_TAG };
  static readonly KEEPS_RUNNING: Trait = { Icon: InfinityIcon, meaning: RunWords.KEEPS_RUNNING, tag: RunWords.KEEPS_RUNNING_TAG };
  static readonly ISOLATED: Trait = { Icon: Shield, meaning: RunWords.ISOLATED, tag: RunWords.ISOLATED_TAG };
  static readonly FULL_ACCESS: Trait = { Icon: LockOpen, meaning: RunWords.FULL_ACCESS, tag: RunWords.FULL_ACCESS_TAG };
  static readonly FULL_ACCESS_HERE: Trait = { Icon: LockOpen, meaning: RunWords.FULL_ACCESS_HERE, tag: RunWords.FULL_ACCESS_TAG };

  // What each way means: in Floqix, in a container, or on a host.
  static readonly IN_FLOQIX: readonly Trait[] = [Traits.STOPS, Traits.FULL_ACCESS_HERE];
  static readonly CONTAINER: readonly Trait[] = [Traits.KEEPS_RUNNING, Traits.ISOLATED];
  static readonly HOST: readonly Trait[] = [Traits.KEEPS_RUNNING, Traits.FULL_ACCESS];

  // What a container or a host means, by its kind.
  static of(kind: 'container' | 'host') {
    return kind === 'host' ? Traits.HOST : Traits.CONTAINER;
  }
}
