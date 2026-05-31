import type { Payload } from 'payload'
import { APIError } from 'payload'

const LOCK_TTL_MS = 10_000
const LOCK_WAIT_MS = 5_000
const LOCK_POLL_MS = 25

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

export async function acquireUserBotMutationLock(
  payload: Payload,
  ownerId: string,
): Promise<void> {
  const deadline = Date.now() + LOCK_WAIT_MS
  const lockExpires = new Date(Date.now() + LOCK_TTL_MS)

  while (Date.now() < deadline) {
    const result = await payload.db.collections.users.updateOne(
      {
        _id: ownerId,
        $or: [
          { _botMutationLock: { $exists: false } },
          { _botMutationLock: false },
          { _botMutationLockExpires: { $lt: new Date() } },
        ],
      },
      {
        $set: {
          _botMutationLock: true,
          _botMutationLockExpires: lockExpires,
        },
      },
    )

    if (result.modifiedCount === 1) {
      return
    }

    await sleep(LOCK_POLL_MS)
  }

  throw new APIError('Another bot operation is in progress. Please retry.', 409)
}

export async function releaseUserBotMutationLock(
  payload: Payload,
  ownerId: string,
): Promise<void> {
  await payload.db.collections.users.updateOne(
    { _id: ownerId },
    {
      $set: {
        _botMutationLock: false,
        _botMutationLockExpires: new Date(0),
      },
    },
  )
}
