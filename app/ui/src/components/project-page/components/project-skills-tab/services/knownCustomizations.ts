// Your skills, MCP servers and plugins as they were last read, kept for the app's run, for a
// project's page to list as it opens, until they've been read again. The skills take a moment, which
// would push down the rest as they came, and the others a few seconds, as claude connects to each
// server.
//
// One KnownCustomizations keeps them for the whole page, a service that components are handed rather
// than import: renderer.tsx makes it as the page loads and provides it (KnownCustomizations.Context),
// and a project's page gets each list with its hook, such as KnownCustomizations.useSkills.
import { useContext, useEffect } from 'react';
import type { McpServer, Plugin, Skill } from '@/lib/bridge';
import { ServiceContext } from '@/lib/serviceContext';

export class KnownCustomizations {
  // Hands the one KnownCustomizations down from renderer.tsx to every part of the page. It holds
  // nothing outside it, where there's none.
  static readonly Context = ServiceContext.create<KnownCustomizations>();

  private skills?: Skill[];
  private mcpServers?: McpServer[];
  private plugins?: Plugin[];

  // The skills for the page that calls it to list: those read since the page opened (read), or
  // until then, those read last. undefined when none have been.
  static useSkills(read?: Skill[]) {
    const known = KnownCustomizations.useKnownCustomizations();
    useEffect(() => {
      if (read) known.skills = read;
    }, [known, read]);
    return read ?? known.skills;
  }

  // The same for the MCP servers.
  static useMcpServers(read?: McpServer[]) {
    const known = KnownCustomizations.useKnownCustomizations();
    useEffect(() => {
      if (read) known.mcpServers = read;
    }, [known, read]);
    return read ?? known.mcpServers;
  }

  // The same for the plugins.
  static usePlugins(read?: Plugin[]) {
    const known = KnownCustomizations.useKnownCustomizations();
    useEffect(() => {
      if (read) known.plugins = read;
    }, [known, read]);
    return read ?? known.plugins;
  }

  // The KnownCustomizations that renderer.tsx made.
  private static useKnownCustomizations(): KnownCustomizations {
    const known = useContext(KnownCustomizations.Context);
    if (!known) throw new Error('Found no KnownCustomizations.Context above the component (see renderer.tsx).');
    return known;
  }
}
