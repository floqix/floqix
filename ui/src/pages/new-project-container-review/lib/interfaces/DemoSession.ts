// A session in a demo's sidebar: its number, its title, the project it's in, how long
// ago you sent it a message (minutesAgo), and its chat, drawn small: the message you sent
// and Claude's answer (reply), or neither for a new project's first session, which waits
// for your first message.
export interface DemoSession {
  id: number;
  title: string;
  projectId: number;
  minutesAgo: number;
  message?: string;
  reply?: string;
}
