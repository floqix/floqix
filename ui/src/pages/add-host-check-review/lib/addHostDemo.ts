import { useEffect, useState } from 'react';
import {
  HostSetup,
  type HostSystem,
} from '@/components/sidebar/components/projects-section/components/new-project-dialog/components/add-host-dialog/lib/hostSetup';
import { ConnectionCheck, type CheckOutcome } from './connectionCheck';

// Where a demo is: both popups open, Add a host over New project (open); both closing,
// once the host has answered (closing); the host added, with its row in the sidebar
// (landed); or New project open again, on the host, from that row (reopened).
export type DemoStage = 'open' | 'closing' | 'landed' | 'reopened';

// What the three demos share: the popups' fields, the pretend check (ConnectionCheck),
// what the pretend host does when it's checked, and where the demo is (DemoStage).
export class AddHostDemo {
  // The address each demo starts with, as the snippets print a computer's on a home
  // network, so Add host can be pressed at once.
  static readonly ADDRESS = '192.168.1.20';

  // A demo's state, and what changes it. Add host (submit) checks the address is one, as
  // the popup does now, then checks the host at it; once the host has answered, the popup
  // says so for holdMs, then both popups close (closing), and closed, called once they've
  // faded, lands the host in the sidebar. Changing the address after a failed check puts
  // the popup back as it was before it. startOver opens both popups again as they were at
  // the start, and round goes up with it, for what a demo keeps of its own to start over
  // too.
  static useAddHostDemo(holdMs: number) {
    const [outcome, setOutcome] = useState<CheckOutcome>('answers');
    const [stage, setStage] = useState<DemoStage>('open');
    const [way, setWay] = useState('existing');
    const [system, setSystem] = useState<HostSystem | undefined>(undefined);
    const [address, setAddress] = useState(AddHostDemo.ADDRESS);
    // What's wrong with the address as an address, once Add host has looked.
    const [problem, setProblem] = useState<string | undefined>(undefined);
    // The address the last check was of, which names the host, and what the host did
    // then, which a change of the picker after it doesn't change.
    const [checked, setChecked] = useState(AddHostDemo.ADDRESS);
    const [checkedOutcome, setCheckedOutcome] = useState<CheckOutcome>('answers');
    const [round, setRound] = useState(0);
    const check = ConnectionCheck.useConnectionCheck();
    const connected = check.state.phase === 'connected';

    useEffect(() => {
      if (!connected || stage !== 'open') return undefined;
      const timer = window.setTimeout(() => setStage('closing'), holdMs);
      return () => window.clearTimeout(timer);
    }, [connected, stage, holdMs]);

    function changeAddress(next: string) {
      setAddress(next);
      setProblem(undefined);
      if (check.state.phase === 'failed') check.stop();
    }

    function submit() {
      const found = HostSetup.problemWith(address);
      setProblem(found);
      if (found) return;
      setChecked(address.trim());
      setCheckedOutcome(outcome);
      check.start(outcome);
    }

    function startOver() {
      check.stop();
      setStage('open');
      setWay('existing');
      setSystem(undefined);
      setAddress(AddHostDemo.ADDRESS);
      setProblem(undefined);
      setChecked(AddHostDemo.ADDRESS);
      setRound((before) => before + 1);
    }

    function closed() {
      setStage('landed');
    }

    function reopen() {
      setStage('reopened');
    }

    function closeReopened() {
      setStage('landed');
    }

    return {
      outcome,
      setOutcome,
      stage,
      round,
      way,
      setWay,
      system,
      setSystem,
      address,
      changeAddress,
      problem,
      checked,
      check: check.state,
      // What went wrong in the last check, and what to do about it.
      failure: ConnectionCheck.problem(checkedOutcome, checked),
      submit,
      stop: check.stop,
      startOver,
      closed,
      reopen,
      closeReopened,
    };
  }
}
