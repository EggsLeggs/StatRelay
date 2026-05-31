import { BotConsole } from '@/components/bot-console'

export default function BotApiLayout({ children }: { children: React.ReactNode }) {
  return <BotConsole page="api">{children}</BotConsole>
}
