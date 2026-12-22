import type { MeterTone } from '@/components/performance-monitor/components/MeterBar';
import type { PlanLimit } from './PlanLimit';

// The colours of a limit's parts in each of its states (see PlanLimit), from the
// palette's ramp for a limit coming up (src/styles/colors.css), as the context meter
// takes them. Its bar is the accent blue while there's room, amber once Claude Code
// warns, and red once it's reached. Its figure is the grey around it, then the darker
// amber or red of the usage-limit sign's tooltip heading, medium, which hold their
// contrast on the sidebar's grey where the amber itself doesn't. Tailwind only finds
// class names written out in full, so keep them whole.
export class LimitTones {
  static readonly BAR: Record<PlanLimit['state'], MeterTone> = {
    normal: 'accent-blue',
    nearing: 'caution',
    reached: 'destructive',
  };

  static readonly FIGURE: Record<PlanLimit['state'], string> = {
    normal: '',
    nearing: 'font-medium text-caution-heading',
    reached: 'font-medium text-destructive-heading',
  };
}
