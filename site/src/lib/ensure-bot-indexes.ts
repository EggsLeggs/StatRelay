import mongoose from 'mongoose'

let botIndexesEnsured = false

export async function ensureBotIndexes(): Promise<void> {
  if (botIndexesEnsured) {
    return
  }

  const db = mongoose.connection.db
  if (!db) {
    return
  }

  await db.collection('bots').createIndex(
    { owner: 1, botId: 1 },
    {
      unique: true,
      name: 'bots_owner_botId_unique',
    },
  )

  await db.collection('botConnections').createIndex(
    { bot: 1, integration: 1 },
    {
      unique: true,
      name: 'botConnections_bot_integration_unique',
    },
  )

  botIndexesEnsured = true
}
