// What to check while the host doesn't answer, as a list in 12px near-black.
interface NoAnswerChecksProps {
  port: string;
}

export function NoAnswerChecks({ port }: NoAnswerChecksProps) {
  return (
    <ul className="flex list-disc flex-col gap-0.5 pl-4 text-small-relaxed text-foreground">
      <li>Check the address, and that the host is on.</li>
      <li>Check that its SSH server is running, and that no firewall blocks port {port}.</li>
    </ul>
  );
}
