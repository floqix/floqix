import { AddressFields } from '@/components/sidebar/components/projects-section/components/new-project-dialog/components/add-host-step/components/AddressFields';
import type { ConnectionStepsProps } from '@/pages/host-connection-review/lib/interfaces/ConnectionStepsProps';

// The host's address and port in a demo, drawn as Add a container's, which say at their end
// what the app has found there.
export function AddressStep({ connection }: ConnectionStepsProps) {
  const { address, port, found, overdue } = connection.view();

  return (
    <AddressFields
      host={{ address, port, remoteSetup: found, overdue }}
      connected={found?.step === 'connected'}
      onAddressChange={connection.setAddress}
      onPortChange={connection.setPort}
    />
  );
}
