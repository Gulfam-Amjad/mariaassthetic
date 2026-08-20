import type { IncomingMessage, ServerResponse } from 'node:http'
import type { Plugin } from 'vite'
import { miaReply, type ChatTurn } from './mia.ts'

function readBody(req: IncomingMessage) {
  return new Promise<string>((resolve, reject) => {
    const chunks: Buffer[] = []
    req.on('data', (chunk) => chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk)))
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')))
    req.on('error', reject)
  })
}

function sendJson(res: ServerResponse, status: number, payload: unknown) {
  res.statusCode = status
  res.setHeader('Content-Type', 'application/json')
  res.end(JSON.stringify(payload))
}

async function handleChat(
  req: IncomingMessage,
  res: ServerResponse,
  env: Record<string, string>,
) {
  if (req.method === 'OPTIONS') {
    res.statusCode = 204
    res.end()
    return
  }

  if (req.method !== 'POST') {
    sendJson(res, 405, { error: 'Use POST' })
    return
  }

  try {
    const parsed = JSON.parse(await readBody(req) || '{}') as { messages?: ChatTurn[] }
    const messages = (parsed.messages || [])
      .filter((message) => message?.content && (message.role === 'user' || message.role === 'assistant'))
      .slice(-12)

    if (!messages.length || messages.at(-1)?.role !== 'user') {
      sendJson(res, 400, { error: 'Send a user message.' })
      return
    }

    const result = await miaReply(messages, env)
    sendJson(res, 200, result)
  } catch (error) {
    sendJson(res, 500, {
      error: error instanceof Error ? error.message : 'Mia is unavailable right now.',
    })
  }
}

export function chatApiPlugin(env: Record<string, string>): Plugin {
  const handler = (req: IncomingMessage, res: ServerResponse, next: () => void) => {
    const path = req.url?.split('?')[0]
    if (path !== '/api/chat') {
      next()
      return
    }
    void handleChat(req, res, env)
  }

  return {
    name: 'mia-chat-api',
    configureServer(server) {
      server.middlewares.use(handler)
    },
    configurePreviewServer(server) {
      server.middlewares.use(handler)
    },
  }
}
