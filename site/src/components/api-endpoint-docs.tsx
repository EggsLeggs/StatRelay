'use client'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs'
import { useState } from 'react'

interface ApiEndpointDocsProps {
  endpoint: string
  method: string
  description: string
  botId: string
}

const EXAMPLE_CURL = `curl -X POST "https://api.statrelay.com/bots/:bot_id/stats" \\
-H "Authorization: Bearer YOUR_TOKEN" \\
-H "Content-Type: application/json" \\
-d '{
  "guildCount": 1000,
  "shardCount": 1,
  "userCount": 10000
}'`

const EXAMPLE_NODE = `const data = {
  guildCount: 1000,
  shardCount: 1,
  userCount: 10000
};

fetch('https://api.statrelay.com/bots/:bot_id/stats', {
  method: 'POST',
  headers: {
    'Authorization': 'Bearer YOUR_TOKEN',
    'Content-Type': 'application/json',
  },
  body: JSON.stringify(data)
})
.then(response => response.json())
.then(data => console.log(data))
.catch(error => console.error('Error:', error));`

const EXAMPLE_PYTHON = `import requests

data = {
    "guildCount": 1000,
    "shardCount": 1,
    "userCount": 10000
}

headers = {
    "Authorization": "Bearer YOUR_TOKEN",
    "Content-Type": "application/json"
}

response = requests.post(
    "https://api.statrelay.com/bots/:bot_id/stats",
    json=data,
    headers=headers
)

print(response.json())`

interface StatsRequestBody {
  guildCount: number
  shardCount?: number
  userCount?: number
}

export function ApiEndpointDocs({ endpoint, method, description, botId }: ApiEndpointDocsProps) {
  const [testData, setTestData] = useState({
    guildCount: '',
    shardCount: '',
    userCount: '',
  })
  const [isLoading, setIsLoading] = useState(false)

  const handleTest = async () => {
    setIsLoading(true)
    try {
      const body: StatsRequestBody = {
        guildCount: parseInt(testData.guildCount),
      }

      if (testData.shardCount) {
        body.shardCount = parseInt(testData.shardCount)
      }
      if (testData.userCount) {
        body.userCount = parseInt(testData.userCount)
      }

      const response = await fetch(`/api/bots/${botId}/stats`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(body),
      })

      const data = await response.json()
      console.log('Stats test response:', data)
    } catch (error) {
      console.error('Error testing stats:', error)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>
          <code className="text-lg">
            {method} {endpoint}
          </code>
        </CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <Tabs defaultValue="curl" className="w-full">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="curl">cURL</TabsTrigger>
            <TabsTrigger value="node">Node.js</TabsTrigger>
            <TabsTrigger value="python">Python</TabsTrigger>
          </TabsList>
          <TabsContent value="curl" className="mt-4">
            <Card>
              <CardContent className="pt-6">
                <pre className="bg-muted text-foreground p-4 rounded-md overflow-x-auto text-sm font-mono">
                  <code>{EXAMPLE_CURL.replace(':bot_id', botId)}</code>
                </pre>
              </CardContent>
            </Card>
          </TabsContent>
          <TabsContent value="node" className="mt-4">
            <Card>
              <CardContent className="pt-6">
                <pre className="bg-muted text-foreground p-4 rounded-md overflow-x-auto text-sm font-mono">
                  <code>{EXAMPLE_NODE.replace(':bot_id', botId)}</code>
                </pre>
              </CardContent>
            </Card>
          </TabsContent>
          <TabsContent value="python" className="mt-4">
            <Card>
              <CardContent className="pt-6">
                <pre className="bg-muted text-foreground p-4 rounded-md overflow-x-auto text-sm font-mono">
                  <code>{EXAMPLE_PYTHON.replace(':bot_id', botId)}</code>
                </pre>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        <Card>
          <CardHeader>
            <CardTitle>Test Endpoint</CardTitle>
            <CardDescription>Send test data to this endpoint</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-3 gap-4">
              <div className="space-y-2">
                <label className="text-sm">Guild Count</label>
                <Input
                  type="number"
                  placeholder="e.g. 1000"
                  value={testData.guildCount}
                  onChange={(e) => setTestData((prev) => ({ ...prev, guildCount: e.target.value }))}
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm">Shard Count</label>
                <Input
                  type="number"
                  placeholder="e.g. 1"
                  value={testData.shardCount}
                  onChange={(e) => setTestData((prev) => ({ ...prev, shardCount: e.target.value }))}
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm">User Count</label>
                <Input
                  type="number"
                  placeholder="e.g. 10000"
                  value={testData.userCount}
                  onChange={(e) => setTestData((prev) => ({ ...prev, userCount: e.target.value }))}
                />
              </div>
            </div>
            <Button onClick={handleTest} disabled={isLoading} className="w-full">
              {isLoading ? 'Testing...' : 'Test Endpoint'}
            </Button>
          </CardContent>
        </Card>
      </CardContent>
    </Card>
  )
}
