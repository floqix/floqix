import { useState } from 'react';
import { CheckCircle } from '@mynaui/icons-react';
import { DemoVersions } from '../lib/demoVersions';
import { DemoBanner } from './DemoBanner';
import { SessionView } from './SessionView';
import { WhatsNewLabel } from './WhatsNewLabel';

// Floqix as the new version opens, which says so once, until you close the banner.
export function InstalledView() {
  const [closed, setClosed] = useState(false);

  function handleClose() {
    setClosed(true);
  }

  return (
    <SessionView
      banner={
        !closed && (
          <DemoBanner icon={<CheckCircle size={16} aria-hidden="true" />} actions={<WhatsNewLabel />} onClose={handleClose}>
            Floqix {DemoVersions.NEW} is installed.
          </DemoBanner>
        )
      }
    />
  );
}
