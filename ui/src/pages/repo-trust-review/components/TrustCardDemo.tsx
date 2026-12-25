import { TrustDemo } from '../lib/trustDemo';
import { SessionLog } from './SessionLog';
import { TrustCard } from './TrustCard';

// Option B: a card of its own for trusting a repository, with Trust as its main button.
export function TrustCardDemo() {
  const demo = TrustDemo.useTrustDemo();

  return (
    <div className="flex flex-col gap-3">
      {demo.asking && <TrustCard onAnswer={demo.answer} />}
      <SessionLog log={demo.log} trusted={demo.trusted} asking={demo.asking} onStartSession={demo.startSession} />
    </div>
  );
}
