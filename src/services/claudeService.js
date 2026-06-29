const GROQ_API_URL = 'https://api.groq.com/openai/v1/chat/completions'

export async function analyzeWithClaude(mentions, brandKeywords, apiKey) {
  if (!apiKey) {
    return mockAnalyze(mentions, brandKeywords)
  }

  try {
    const response = await fetch(GROQ_API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: 'llama-3.3-70b-versatile',
        temperature: 0.3,
        max_tokens: 4096,
        messages: [
          {
            role: 'system',
            content: 'You are a social listening analyst. Always respond with ONLY a valid JSON array, no other text.',
          },
          {
            role: 'user',
            content: `Analyze each social media mention for the brand: "${brandKeywords.join(', ')}".

Return a JSON array of objects with these exact fields:
- "text": the original text
- "sentiment": "positive" | "negative" | "neutral"
- "riskFlags": array of strings (e.g. "reputational", "crisis", "churn_signal", or empty array)
- "tag": "pain_point" | "positive_signal" | "neutral_observation"
- "summary": 1 sentence summary of what was said

Mentions:
${mentions.map((m, i) => `[${i}] Platform: ${m.platform}\nText: ${m.text}`).join('\n\n')}`,
          },
        ],
      }),
    })

    if (!response.ok) {
      const errBody = await response.text()
      throw new Error(`Groq API error (${response.status}): ${errBody}`)
    }

    const data = await response.json()
    const content = data.choices[0].message.content
    const cleaned = content.replace(/```json\s*/g, '').replace(/```\s*/g, '').trim()
    const jsonMatch = cleaned.match(/\[[\s\S]*\]/)
    if (jsonMatch) {
      return JSON.parse(jsonMatch[0])
    }
    throw new Error('Could not parse model response')
  } catch (err) {
    console.error('Groq API call failed, using mock:', err)
    return mockAnalyze(mentions, brandKeywords)
  }
}

function mockAnalyze(mentions, brandKeywords) {
  const painPointTriggers = ['broken', 'bug', 'issue', 'problem', 'slow', 'crash', 'bad', 'terrible', 'worst', 'hate', 'frustrat', 'awful', 'horrible', 'disappoint', 'fail', 'error', 'glitch']
  const positiveTriggers = ['great', 'love', 'amazing', 'awesome', 'fantastic', 'wonderful', 'excellent', 'best', 'perfect', 'beautiful', 'incredible', 'impressive', 'outstanding']

  return mentions.map((m) => {
    const lower = m.text.toLowerCase()
    let sentiment = 'neutral'
    let tag = 'neutral_observation'
    let riskFlags = []

    const hasPain = painPointTriggers.some((t) => lower.includes(t))
    const hasPos = positiveTriggers.some((t) => lower.includes(t))

    if (hasPain) {
      sentiment = 'negative'
      tag = 'pain_point'
      if (lower.includes('crash') || lower.includes('down') || lower.includes('outage')) {
        riskFlags.push('crisis')
      }
      if (lower.includes('switch') || lower.includes('leaving') || lower.includes('cancel') || lower.includes('unsubscrib')) {
        riskFlags.push('churn_signal')
      }
      if (lower.includes('scam') || lower.includes('fraud') || lower.includes('lawsuit')) {
        riskFlags.push('reputational')
      }
    } else if (hasPos) {
      sentiment = 'positive'
      tag = 'positive_signal'
    }

    const summary = generateSummary(m.text, sentiment, tag)
    return { text: m.text, sentiment, riskFlags, tag, summary }
  })
}

function generateSummary(text, sentiment, tag) {
  const prefixes = {
    pain_point: 'User reports issue: ',
    positive_signal: 'Positive feedback: ',
    neutral_observation: 'Observation: ',
  }
  const prefix = prefixes[tag] || ''
  const truncated = text.length > 100 ? text.slice(0, 100) + '...' : text
  return prefix + truncated
}

export const PLATFORMS = [
  { id: 'twitter', label: 'Twitter/X', color: '#1DA1F2' },
  { id: 'reddit', label: 'Reddit', color: '#FF4500' },
  { id: 'instagram', label: 'Instagram', color: '#E4405F' },
  { id: 'linkedin', label: 'LinkedIn', color: '#0A66C2' },
  { id: 'nairaland', label: 'Nairaland', color: '#008000' },
  { id: 'facebook', label: 'Facebook', color: '#1877F2' },
  { id: 'tiktok', label: 'TikTok', color: '#FE2C55' },
]

export const CRAWL_PLATFORMS = PLATFORMS.filter((p) => p.id !== 'linkedin')
