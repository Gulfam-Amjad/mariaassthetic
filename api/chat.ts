import { miaReply, type ChatTurn } from '../server/mia'

type JsonRequest = {
  method?: string
  body?: { messages?: ChatTurn[] }
}

type JsonResponse = {
  status: (code: number) => JsonResponse
  json: (payload: unknown) => void
}

export default async function handler(req: JsonRequest, res: JsonResponse) {
  if (req.method === 'OPTIONS') {
    res.status(204).json({})
    return
  }

  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Use POST' })
    return
  }

  const messages = (req.body?.messages || [])
    .filter((message) => message?.content && (message.role === 'user' || message.role === 'assistant'))
    .slice(-12)

  if (!messages.length || messages.at(-1)?.role !== 'user') {
    res.status(400).json({ error: 'Send a user message.' })
    return
  }

  try {
    const result = await miaReply(messages, process.env as Record<string, string>)
    res.status(200).json(result)
  } catch (error) {
    res.status(500).json({
      error: error instanceof Error ? error.message : 'Mia is unavailable right now.',
    })
  }
}
