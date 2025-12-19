import { Card } from './ui/card'
import { Input } from './ui/input'
import payloadConfig from '@payload-config'
import { getPayload } from 'payload'
import { headers as getHeaders } from 'next/headers'
import Link from 'next/link'
import Image from 'next/image'
import { Bot } from '@/payload/payload-types'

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
      <div className="rounded-md grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-3">
        {bots.map((bot) => (
          <BotCard bot={bot} key={bot.id} />
        ))}
      </div>
    </div>
  )
}

const BotCard = ({ bot }: { bot: Bot }) => {
  return (
    <Link href={`/dashboard/bot/${bot.id}`} className="group">
      <div className="bg-[#202020] text-white group-hover:rounded-3xl rounded-lg p-2 flex flex-row gap-2 transition-all duration-200">
        <div className="grid grid-cols-3 flex-1 gap-1">
          <div className="col-span-3 bg-white text-black border-secondary group-hover:rounded-[90px] rounded-lg text-center p-1 border-4 font-semibold transition-all duration-200 text-lg">
            {bot.name}
          </div>
          <div className="col-span-3 bg-[#FD5D3D] text-center mt-0.5 px-2 py-1 rounded-2xl w-fit ml-auto h-fit">
            {bot.botId}
          </div>
          {/* TODO add connection logos */}
        </div>
        <div className="bg-[#00924E] h-fit col-span-2 row-span-3 relative group-hover:rounded-3xl rounded-lg transition-all duration-200 p-2">
          <Image
            src={bot.avatar || '/default-avatar.png'}
            alt="Bot Icon"
            width={56}
            height={56}
            objectFit={'contain'}
            className="group-hover:rounded-[28px] rounded-lg transition-all duration-200"
          />
        </div>
      </div>
    </Link>
  )
}
