// src/utils/claude.js

const MODEL = 'claude-sonnet-4-20250514'
const API   = 'https://api.anthropic.com/v1/messages'

export async function callClaude(system, userMessage, maxTokens = 1200) {
  const res = await fetch(API, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model: MODEL,
      max_tokens: maxTokens,
      system,
      messages: [{ role: 'user', content: userMessage }],
    }),
  })
  if (!res.ok) throw new Error(`Claude API error: ${res.status}`)
  const json = await res.json()
  return json.content?.[0]?.text || ''
}

export function parseJSON(raw) {
  const clean = raw.replace(/```json|```/g, '').trim()
  return JSON.parse(clean)
}
