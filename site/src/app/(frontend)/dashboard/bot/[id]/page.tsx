'use client'

import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { useParams } from 'next/navigation'
import { useState } from 'react'
import { toast } from 'sonner'

const testStats = async (id: string) => {
  try {
    const response = await fetch(`/api/bots/${id}/stats`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        guildCount: 5300,
        // shardCount: 1,
        // userCount: 1000,
      }),
    })
    const data = await response.json()
    console.log('Stats test response:', data)
    return data
  } catch (e) {
    console.error('Error testing stats:', e)
    throw e
  }
}

const BotDashboardPage = () => {
  const { id } = useParams<{ id: string }>()

  const [isLoading, setIsLoading] = useState(false)

  const handleTestStats = async () => {
    try {
      setIsLoading(true)
      const result = await testStats(id)
      toast.success(result.message)
    } catch (e) {
      console.error('Error testing stats:', e)
      toast.error('Error testing stats. Check console for details.')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="space-y-4">
      <Card>
        <CardContent className="py-2 px-8 space-y-2">
          <p className="text-lg">Add some more connections</p>
          <Button variant="secondary">Add New Connection</Button>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="py-2 px-8 space-y-2">
          <p className="text-lg">Test Stats Posting</p>
          <Button variant="outline" onClick={handleTestStats} disabled={isLoading}>
            {isLoading ? 'Testing...' : 'Test Post Stats'}
          </Button>
          <p className="text-sm text-muted-foreground">
            This will test posting stats with sample data: 100 guilds, 1 shard, 1000 users
          </p>
        </CardContent>
      </Card>

      <div>
        <p>Get Configuration Details</p>
      </div>
    </div>
  )
}

export default BotDashboardPage
