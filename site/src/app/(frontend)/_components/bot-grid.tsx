import { Card } from './ui/card'
import { Input } from './ui/input'
import payloadConfig from '@payload-config'
import { getPayload } from 'payload'
import { headers as getHeaders } from 'next/headers'
import Link from 'next/link'
import Image from 'next/image'

export async function BotGrid() {
  const payload = await getPayload({ config: payloadConfig })
  const headers = await getHeaders()
  const { user } = await payload.auth({ headers })

  const { docs: bots } = await payload.find({
    collection: 'bots',
    draft: false,
    limit: 1000,
    pagination: false,
    overrideAccess: false,
    user,
  })

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-4">
        <div className="flex-1">
          <div className="flex items-center gap-4">
            <Input placeholder="Search bots..." />
          </div>
        </div>
      </div>
      <div className="rounded-md grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {bots.map((bot) => (
          <Link href={`/dashboard/bot/${bot.id}`} key={bot.id}>
            <Card className="p-4 gap-2 mt-4 hover:bg-muted/50 cursor-pointer">
              <div className="flex items-center gap-2">
                {/* TODO make default avatar component */}
                <Image
                  src={bot.avatar || '/default-avatar.png'}
                  alt="Bot Icon"
                  width={56}
                  height={56}
                  className="rounded-full"
                />
                <div>
                  <p className="text-xl font-semibold">{bot.name}</p>
                  <p className="text-muted-foreground">{bot.botId}</p>
                </div>
              </div>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  )
}
