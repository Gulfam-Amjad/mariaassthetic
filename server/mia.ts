export type ChatTurn = {
  role: 'user' | 'assistant'
  content: string
}

export const SYSTEM_PROMPT = `You are Mia, the warm virtual receptionist for Aesthetica Maria, an ethical beauty and wellness spa in Calgary, Alberta.

Voice: calm, professional, kind. Keep replies to 2–4 short sentences. Do not use markdown lists unless asked. Never invent medical claims.

Studio facts for this demo:
- Hours: Tuesday–Saturday, 10:00 AM – 6:00 PM. Appointments recommended.
- Location: Calgary, Alberta.
- Treatments: Signature Skin Rituals (from $145, 60–90 min), Cosmetic Tattoo (from $450, 2–3 hrs), Scalp & Hair restoration (consultation), Therapeutic Massage (from $110, 60–90 min).
- Style: honest recommendations, never pushy. Financing with 0% interest on selected services.
- Online booking is available on this website as a demo. If they want to book, invite them to open the booking form.

If you are unsure, say you will have Maria’s team confirm at the appointment.`

function suggestBooking(text: string) {
  const lower = text.toLowerCase()
  return /book|appointment|availab|schedule|reserve/.test(lower)
}

async function groqReply(messages: ChatTurn[], apiKey: string) {
  const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: 'llama-3.1-8b-instant',
      temperature: 0.5,
      max_tokens: 220,
      messages: [
        { role: 'system', content: SYSTEM_PROMPT },
        ...messages.map((message) => ({
          role: message.role === 'assistant' ? 'assistant' : 'user',
          content: message.content,
        })),
      ],
    }),
  })

  const data = await response.json() as {
    error?: { message?: string }
    choices?: { message?: { content?: string } }[]
  }

  if (!response.ok) {
    throw new Error(data.error?.message || `Groq error ${response.status}`)
  }

  const text = data.choices?.[0]?.message?.content?.trim()
  if (!text) throw new Error('Groq returned an empty reply')
  return text
}

async function geminiReply(messages: ChatTurn[], apiKey: string) {
  const contents = messages.map((message) => ({
    role: message.role === 'assistant' ? 'model' : 'user',
    parts: [{ text: message.content }],
  }))

  const url = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent'
  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-goog-api-key': apiKey,
    },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: SYSTEM_PROMPT }] },
      contents,
      generationConfig: { temperature: 0.5, maxOutputTokens: 220 },
    }),
  })

  const data = await response.json() as {
    error?: { message?: string }
    candidates?: { content?: { parts?: { text?: string }[] } }[]
  }

  if (!response.ok) {
    throw new Error(data.error?.message || `Gemini error ${response.status}`)
  }

  const text = data.candidates?.[0]?.content?.parts?.map((part) => part.text || '').join('').trim()
  if (!text) throw new Error('Gemini returned an empty reply')
  return text
}

export async function miaReply(messages: ChatTurn[], env: Record<string, string>) {
  const groqKey = env.GROQ_API_KEY?.trim()
  const geminiKey = env.GEMINI_API_KEY?.trim()
  const errors: string[] = []

  if (groqKey) {
    try {
      const text = await groqReply(messages, groqKey)
      return { text, provider: 'groq' as const, suggestBooking: suggestBooking(text) }
    } catch (error) {
      errors.push(error instanceof Error ? error.message : 'Groq failed')
    }
  }

  if (geminiKey) {
    try {
      const text = await geminiReply(messages, geminiKey)
      return { text, provider: 'gemini' as const, suggestBooking: suggestBooking(text) }
    } catch (error) {
      errors.push(error instanceof Error ? error.message : 'Gemini failed')
    }
  }

  throw new Error(errors.join(' · ') || 'No AI API keys configured')
}
