import type { MeterTone } from '@/components/common/MeterBar';
import type { Tone } from '@/components/performance-monitor/lib/monitorTones';
import type { ContextReading } from '@/lib/bridge';

// How full the context window reads in the demos, by the context meter's own thresholds
// (see ContextMeter): from 70% a long task may not fit, and from 90% the next message
// itself may not.
export class ContextTone {
  private static readonly WARN = 0.7;
  private static readonly CRITICAL = 0.9;

  // As the Performance page rates a figure (see MonitorTones), for the figure's colour and
  // the Performance tab's mark.
  static of(context: ContextReading): Tone {
    const full = ContextTone.share(context);
    if (full >= ContextTone.CRITICAL) return 'bad';
    return full >= ContextTone.WARN ? 'warn' : 'normal';
  }

  // The colour of a bar of it, as the context meter's ring: the logo blue while there's
  // room, amber from 70% and red from 90%.
  static meterTone(context: ContextReading): MeterTone {
    const full = ContextTone.share(context);
    if (full >= ContextTone.CRITICAL) return 'destructive';
    return full >= ContextTone.WARN ? 'caution' : 'accent-blue';
  }

  // How full it is, in percent.
  static percent(context: ContextReading) {
    return 100 * ContextTone.share(context);
  }

  private static share(context: ContextReading) {
    return context.window > 0 ? context.used / context.window : 0;
  }
}
