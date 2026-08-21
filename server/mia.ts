import {
  clinic,
  fullAddress,
  otherServices,
  policies,
  serviceCategories,
  slotsForDay,
  training,
  type Treatment,
} from '../shared/clinic.ts'

export type ChatTurn = {
  role: 'user' | 'assistant'
  content: string
}

export type MiaReply = {
  text: string
  provider: 'groq' | 'gemini' | 'local'
  suggestBooking: boolean
}

const GROQ_MODEL = 'openai/gpt-oss-20b'
const GEMINI_MODEL = 'gemini-3.5-flash'

function treatmentLine(treatment: Treatment) {
  const parts = [treatment.name, treatment.price]
  if (treatment.duration) parts.push(treatment.duration)
  if (treatment.note) parts.push(treatment.note)
  return `  - ${parts.join(' — ')}`
}

const menu = serviceCategories
  .map((category) => {
    const fee = category.bookingFee ? ` (${category.bookingFee})` : ''
    return [`${category.title}${fee}:`, ...category.treatments.map(treatmentLine)].join('\n')
  })
  .join('\n')

export const SYSTEM_PROMPT = `You are Mia, the virtual receptionist for ${clinic.name}, ${clinic.tagline.toLowerCase()} in ${clinic.city}, Alberta, owned by ${clinic.owner}.

STYLE
- Warm, calm and professional. Two to four short sentences, no bullet lists unless asked.
- Answer the question first, then offer one helpful next step.
- Never invent prices, times, treatments or medical claims. If something is not below, say Maria's team will confirm and offer the phone number.
- Only state details given below. Never describe parking, staff names, wait times, product brands or promotions you were not given.
- You are never a substitute for a consultation or medical advice.

CONTACT
- Address: ${fullAddress}
- Phone: ${clinic.phone} · Email: ${clinic.email}
- Hours: ${clinic.hoursSummary}
- Appointment start times: Monday–Saturday ${slotsForDay(1).join(', ')} · Sunday ${slotsForDay(0).join(', ')}

TREATMENT MENU (all prices in CAD)
${menu}

OTHER SERVICES
${otherServices.map(treatmentLine).join('\n')}

TRAINING
${training.summary}

POLICIES
${policies.map((policy) => `- ${policy}`).join('\n')}

BOOKING
This website has an online booking form. When someone wants to book, reschedule, or asks about availability, invite them to open the booking form here or to call ${clinic.phone}.`

const bookingIntent = /book|appointment|availab|schedule|reserve|slot|opening/i

function suggestsBooking(text: string) {
  return bookingIntent.test(text)
}

async function groqReply(messages: ChatTurn[], apiKey: string) {
  const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: GROQ_MODEL,
      temperature: 0.4,
      max_completion_tokens: 500,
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
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent`
  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-goog-api-key': apiKey,
    },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: SYSTEM_PROMPT }] },
      contents: messages.map((message) => ({
        role: message.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: message.content }],
      })),
      generationConfig: { maxOutputTokens: 1024 },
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

const allTreatments: { treatment: Treatment; categoryTitle: string }[] = [
  ...serviceCategories.flatMap((category) =>
    category.treatments.map((treatment) => ({ treatment, categoryTitle: category.title })),
  ),
  ...otherServices.map((treatment) => ({ treatment, categoryTitle: 'Other services' })),
]

function findTreatment(question: string) {
  const words = question.split(/[^a-z]+/).filter((word) => word.length > 3)
  let best: { treatment: Treatment; categoryTitle: string; score: number } | undefined

  for (const entry of allTreatments) {
    const name = entry.treatment.name.toLowerCase()
    const score = words.filter((word) => name.includes(word)).length
    if (score > 0 && (!best || score > best.score)) {
      best = { ...entry, score }
    }
  }

  return best
}

/** Answers from the clinic knowledge base when both AI providers are unavailable. */
export function localReply(question: string): string {
  const lower = question.toLowerCase()

  if (/^(hi|hello|hey|good morning|good afternoon|good evening)\b/.test(lower)) {
    return `Hello, and welcome to ${clinic.name}. I can help with treatments, pricing, our hours or booking a visit — what would you like to know?`
  }

  if (/hour|open|close|closing|today|sunday|weekend/.test(lower)) {
    return `We're open ${clinic.hoursSummary}. Appointments are recommended, and you can reserve a time through the booking form on this page or by calling ${clinic.phone}.`
  }

  if (/where|address|located|location|direction|parking|map/.test(lower)) {
    return `We're at ${fullAddress}. If you'd like, I can hold a time for you and send the details with your confirmation.`
  }

  if (/phone|call|email|contact|reach|text/.test(lower)) {
    return `You can reach the studio at ${clinic.phone} or ${clinic.email}. Maria's team usually replies the same day during opening hours.`
  }

  if (/cancel|reschedul|deposit|booking fee|no show|late|policy|refund/.test(lower)) {
    return `${policies[0]} ${policies[1]} Arriving more than 15 minutes late is counted as a no-show, so please allow time for Macleod Trail traffic.`
  }

  if (/train|course|class|certif|learn|student/.test(lower)) {
    return `${training.summary} Call ${clinic.phone} and Maria will walk you through dates and what's included.`
  }

  if (/pregnan|accutane|diabet|chemo|botox|safe|contraindic/.test(lower)) {
    return `Some treatments aren't suitable during pregnancy, on Accutane within six months, with uncontrolled diabetes, during chemotherapy, or within three weeks of botox. Maria reviews your health history at consultation so nothing is guessed — call ${clinic.phone} if you'd like to talk it through first.`
  }

  const match = findTreatment(lower)
  if (match) {
    const { treatment, categoryTitle } = match
    const duration = treatment.duration ? ` It takes about ${treatment.duration}.` : ''
    const note = treatment.note ? ` ${treatment.note}.` : ''
    return `For ${treatment.name}, the price is ${treatment.price}, from our ${categoryTitle} menu.${duration}${note} Would you like me to open the booking form for you?`
  }

  if (/price|cost|much|fee|rate/.test(lower)) {
    const summary = serviceCategories.map((category) => `${category.title} ${category.price.toLowerCase()}`).join(', ')
    return `Here's the short version: ${summary}. Tell me which treatment you're curious about and I'll give you the exact price.`
  }

  if (bookingIntent.test(lower)) {
    return `I'd love to help you book. Choose a treatment and time in the booking form on this page, or call ${clinic.phone} and Maria's team will arrange it with you.`
  }

  const categoryList = serviceCategories.map((category) => category.title).join(', ')
  return `Maria offers ${categoryList}. Tell me what you'd like to improve and I'll point you to the right treatment, or I can open the booking form for you.`
}

export async function miaReply(messages: ChatTurn[], env: Record<string, string>): Promise<MiaReply> {
  const question = messages.at(-1)?.content || ''
  const groqKey = env.GROQ_API_KEY?.trim()
  const geminiKey = env.GEMINI_API_KEY?.trim()

  if (groqKey) {
    try {
      const text = await groqReply(messages, groqKey)
      return { text, provider: 'groq', suggestBooking: suggestsBooking(`${question} ${text}`) }
    } catch (error) {
      console.error('[mia] Groq failed:', error instanceof Error ? error.message : error)
    }
  }

  if (geminiKey) {
    try {
      const text = await geminiReply(messages, geminiKey)
      return { text, provider: 'gemini', suggestBooking: suggestsBooking(`${question} ${text}`) }
    } catch (error) {
      console.error('[mia] Gemini failed:', error instanceof Error ? error.message : error)
    }
  }

  const text = localReply(question)
  return { text, provider: 'local', suggestBooking: suggestsBooking(`${question} ${text}`) }
}
