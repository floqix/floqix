import type { ReactNode } from 'react';
import { ArrowUpCircle } from '@mynaui/icons-react';
import type { DemoRun } from '../lib/demo-run/demoRun';
import { DemoVersions } from '../lib/demoVersions';
import { DemoBanner } from './DemoBanner';
import { WhatsNewLabel } from './WhatsNewLabel';

// The banner over a chat once the new version is ready to install, with its button (children), until
// Floqix closes. In an option that says so, it has how long restarting takes too. restarting is set
// once you've selected the button.
interface ReadyBannerProps {
  run: DemoRun;
  restarting?: boolean;
  children: ReactNode;
}

export function ReadyBanner({ run, restarting = false, children }: ReadyBannerProps) {
  return (
    <DemoBanner
      icon={<ArrowUpCircle size={16} aria-hidden="true" />}
      closeDisabled={restarting}
      actions={
        <>
          <WhatsNewLabel />
          {children}
        </>
      }
    >
      Floqix {DemoVersions.NEW} is ready to install.
      {run.plan.saysHowLong && ' Restarting usually takes less than 30 seconds.'}
    </DemoBanner>
  );
}
