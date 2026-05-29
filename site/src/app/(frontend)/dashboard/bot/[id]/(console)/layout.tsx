import { BotConsole } from '@/components/bot-console'

export default function BotConsoleLayout({ children }: { children: React.ReactNode }) {
  return <BotConsole page="connections">{children}</BotConsole>
}
