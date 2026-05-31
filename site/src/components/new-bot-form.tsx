'use client'
import { useState } from 'react'
import { Input } from './ui/input'
import { Button } from './ui/button'
import { Label } from './ui/label'
// import { requestIntegration } from '@/app/(frontend)/_actions/requestIntegration'
// import { useResettableActionState } from '@/app/(frontend)/_lib/useResettableActionState'
import { CircleNotch } from '@phosphor-icons/react/dist/csr/CircleNotch'
import { X } from '@phosphor-icons/react/dist/csr/X'
import { Card, CardDescription, CardTitle } from './ui/card'
import Image from 'next/image'
import { discordAppIconUrl } from '@/lib/discord-cdn'

async function readErrorMessage(res: Response) {
  try {
    const data = await res.json()
    if (typeof data?.message === 'string') return data.message
    const errors = data?.errors
    if (Array.isArray(errors) && typeof errors[0]?.message === 'string') {
      return errors[0].message
    }
  } catch {
    // Fall back to status text when the response is not JSON.
  }

  return res.statusText || 'Something went wrong'
}

export function NewBotForm() {
  // TODO Swap out with add bot endpoint
  // const { state, formAction, isPending } = useResettableActionState<{
  //   error: null | string
  //   message: null | string
  //   formFields: { name: FormDataEntryValue | null; description: FormDataEntryValue | null } | null
  // }>(requestIntegration, {
  //   error: null,
  //   message: '',
  //   formFields: null,
  // })

  // const { message, error, formFields } = state

  const [isPending, setIsPending] = useState(false)
  const [botDetails, setBotDetails] = useState<{ id: string; icon?: string | null; name: string }>()
  const [findBotError, setFindBotError] = useState<string | null>(null)

  // TODO: Make this a server side action maybe?
  const onFindBot = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setIsPending(true)
    const formData = new FormData(e.currentTarget.closest('form') as HTMLFormElement)
    const id = formData.get('id') as string
    const res = await fetch(`/api/bots/details/${id}`, {
      method: 'GET',
      cache: 'no-store',
    })
    if (res.ok) {
      const data = await res.json()
      setBotDetails(data)
    } else {
      setFindBotError(await readErrorMessage(res))
      setBotDetails(undefined)
      // setStep(1)
    }
    setIsPending(false)
  }

  const onCreateBot = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setIsPending(true)
    const formData = new FormData(e.currentTarget.closest('form') as HTMLFormElement)
    const botId = formData.get('id') as string
    const res = await fetch(`/api/bots/details/${botId}`, {
      method: 'POST',
      cache: 'no-store',
    })
    if (res.ok) {
      // redirect to /dashboard/bot/id
      const data = await res.json()
      const id = data.id
      window.location.href = `/dashboard/bot/${id}`
    } else {
      setFindBotError(await readErrorMessage(res))
      setBotDetails(undefined)
    }
    setIsPending(false)
  }

  const previewIconUrl = botDetails
    ? discordAppIconUrl(botDetails.id, botDetails.icon)
    : null

  return (
    <div>
      <h3 className="font-semibold mb-2">Provide Your Bot&apos;s Application ID</h3>
      <p className="mb-4">
        By providing your Discord bot&apos;s application ID, we are able to identify your bot and
        detect available integrations.
      </p>
      {botDetails ? (
        <form className="space-y-4" onSubmit={onCreateBot}>
          <Card className="bg-muted text-muted-foreground p-4 gap-2 mt-4">
            <CardDescription className="items-center justify-between flex">
              <div className="flex gap-4 items-center">
                {previewIconUrl ? (
                  <Image
                    src={previewIconUrl}
                    alt="Bot Icon"
                    width={32}
                    height={32}
                    className="rounded-full"
                  />
                ) : (
                  <div className="flex h-8 w-8 items-center justify-center rounded-full border border-border bg-background text-xs text-muted-foreground">
                    ?
                  </div>
                )}
                <div>
                  <p className="font-semibold">{botDetails.name}</p>
                  <p className="text-sm font-mono text-muted-foreground">{botDetails.id}</p>
                </div>
              </div>
              <X className="cursor-pointer" weight="regular" onClick={() => setBotDetails(undefined)} />
            </CardDescription>
          </Card>
          <input type="hidden" name="id" value={botDetails.id} />
          <Button variant="default" disabled={isPending} type="submit">
            <p data-ispending={isPending} className="data-[isPending=true]:opacity-0">
              Add Bot
            </p>
            <CircleNotch
              data-ispending={isPending}
              className="data-[isPending=true]:opacity-100 opacity-0 absolute inset-0 m-auto animate-spin size-4"
              weight="bold"
            />
          </Button>
          {/* {error && (
              <Card className="bg-destructive text-destructive-foreground p-4 gap-2 mt-4">
                <CardTitle>Error</CardTitle>
                <CardDescription className="text-destructive-foreground">{error}</CardDescription>
              </Card>
            )} */}
        </form>
      ) : (
        <form onSubmit={onFindBot} className="space-y-4">
          <div className="grid w-full gap-1.5">
            <Label htmlFor="name">Application ID</Label>
            <Input id="id" name="id" required disabled={isPending} />
          </div>
          <div className="flex justify-end mt-4">
            <Button variant="default" disabled={isPending} className="relative" type="submit">
              <p data-ispending={isPending} className="data-[isPending=true]:opacity-0">
                Find Bot
              </p>
              <CircleNotch
                data-ispending={isPending}
                className="data-[isPending=true]:opacity-100 opacity-0 absolute inset-0 m-auto animate-spin"
                weight="bold"
              />
            </Button>
          </div>
          {findBotError && (
            <Card className="bg-destructive text-destructive-foreground p-4 gap-2 mt-4">
              <CardTitle>Error</CardTitle>
              <CardDescription className="text-destructive-foreground">
                {findBotError}
              </CardDescription>
            </Card>
          )}
        </form>
      )}
    </div>
  )
}
