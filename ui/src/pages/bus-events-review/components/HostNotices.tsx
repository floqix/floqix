import { PageButtons } from '@/components/common/lib/pageButtons';
import { MonitorRow } from '@/components/performance-monitor/components/MonitorRow';
import type { DemoBus } from '../lib/demoBus';
import { EventTime } from '../lib/eventTime';
import type { DemoHost } from '../lib/interfaces/DemoHost';

// A row for each host whose events don't reach the app now, saying why, with what puts it right,
// as the Hosts page has it: Reconnect for one that's offline, and Update to for one whose host
// server is from before the app could ask it for its events. Without them, the list would look
// whole when it isn't.
interface HostNoticesProps {
  bus: DemoBus;
}

export function HostNotices({ bus }: HostNoticesProps) {
  return bus.hosts.map((host) => {
    if (host.offlineSince !== undefined) {
      return (
        <MonitorRow
          key={host.id}
          label={`${host.name} is offline`}
          detail={`Since ${EventTime.toSecond(host.offlineSince)}. What's published there until it's back won't show here.`}
        >
          <NoticeButton host={host} label="Reconnect" onPress={() => bus.say(`Reconnects ${host.name}, as on the Hosts page.`)} />
        </MonitorRow>
      );
    }
    if (host.update) {
      return (
        <MonitorRow key={host.id} label={`${host.name} needs an update`} detail={`Its host server is ${host.version}. Its events show here from ${host.update} on.`}>
          <NoticeButton host={host} label={`Update to ${host.update}`} onPress={() => bus.say(`Updates ${host.name}, as on the Hosts page.`)} />
        </MonitorRow>
      );
    }
    return null;
  });
}

// The button at the end of a host's row (label), named for the host for screen readers.
interface NoticeButtonProps {
  host: DemoHost;
  label: string;
  onPress: () => void;
}

function NoticeButton({ host, label, onPress }: NoticeButtonProps) {
  function handleClick() {
    onPress();
  }

  return (
    <button type="button" aria-label={`${label}: ${host.name}`} onClick={handleClick} className={PageButtons.SECONDARY_SM}>
      {label}
    </button>
  );
}
