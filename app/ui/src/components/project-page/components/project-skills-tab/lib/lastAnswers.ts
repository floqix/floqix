import { useEffect } from 'react';
import type { McpServer, Plugin, Skill } from '@/lib/bridge';

// Your skills, MCP servers and plugins as they were last read, kept for the app's run, for a
// project's page to list as it opens, until they've been read again. The skills take a moment, which
// would push down the rest as they came, and the others a few seconds, as claude connects to each
// server.
export class LastAnswers {
  private static skills?: Skill[];
  private static mcpServers?: McpServer[];
  private static plugins?: Plugin[];

  // The skills for the page that calls it to list: those read since the page opened (said), or
  // until then, those read last. undefined when none have been.
  static useSkills(said?: Skill[]) {
    useEffect(() => {
      if (said) LastAnswers.skills = said;
    }, [said]);
    return said ?? LastAnswers.skills;
  }

  // The same for the MCP servers.
  static useMcpServers(said?: McpServer[]) {
    useEffect(() => {
      if (said) LastAnswers.mcpServers = said;
    }, [said]);
    return said ?? LastAnswers.mcpServers;
  }

  // The same for the plugins.
  static usePlugins(said?: Plugin[]) {
    useEffect(() => {
      if (said) LastAnswers.plugins = said;
    }, [said]);
    return said ?? LastAnswers.plugins;
  }
}
