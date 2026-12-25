import { BookOpen, Box, Command, Download, Puzzle } from '@mynaui/icons-react';
import type { DemoCommand } from '../lib/interfaces/DemoCommand';

// A 14px icon for what a command is (command): Claude Code's own, a skill (the book the
// + menu's Skills has), a plugin's skill, an MCP server's prompt, or a skill on the
// Skills page that isn't installed in the session yet.
interface KindIconProps {
  command: DemoCommand;
}

export function KindIcon({ command }: KindIconProps) {
  const props = { size: 14, 'aria-hidden': true, className: 'shrink-0 text-passive' };
  if (command.place === 'notInstalled') return <Download {...props} />;
  if (command.kind === 'builtin') return <Command {...props} />;
  if (command.kind === 'plugin') return <Puzzle {...props} />;
  if (command.kind === 'mcp') return <Box {...props} />;
  return <BookOpen {...props} />;
}
