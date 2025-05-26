import type { TextFieldValidation } from 'payload'

export const uniquePerUser: TextFieldValidation = async (botId, { req: { payload, user }, id }) => {
  if (!user) return 'You must be logged in to create a bot.'
  const existingRecords = await payload.find({
    collection: 'bots',
    where: {
      owner: {
        equals: user.id,
      },
      botId: {
        equals: botId,
      },
      id: {
        not_equals: id,
      },
    },
  })

  if (existingRecords.docs.length !== 0)
    return 'You cannot have more than one bot with the same ID.'

  return true
}
