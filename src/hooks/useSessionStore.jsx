import { createContext, useContext, useReducer, useCallback } from 'react'

const StoreContext = createContext(null)

const initialState = {
  brandKeywords: [],
  mentions: [],
  apiKey: import.meta.env.VITE_GROQ_API_KEY || localStorage.getItem('groq_api_key') || '',
}

function reducer(state, action) {
  switch (action.type) {
    case 'SET_API_KEY':
      localStorage.setItem('groq_api_key', action.payload)
      return { ...state, apiKey: action.payload }

    case 'ADD_KEYWORD':
      if (state.brandKeywords.includes(action.payload)) return state
      return { ...state, brandKeywords: [...state.brandKeywords, action.payload] }

    case 'REMOVE_KEYWORD':
      return { ...state, brandKeywords: state.brandKeywords.filter((k) => k !== action.payload) }

    case 'ADD_MENTIONS':
      return { ...state, mentions: [...state.mentions, ...action.payload] }

    case 'CLEAR_MENTIONS':
      return { ...state, mentions: [] }

    default:
      return state
  }
}

export function StoreProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, initialState)

  const setApiKey = useCallback((key) => dispatch({ type: 'SET_API_KEY', payload: key }), [])
  const addKeyword = useCallback((kw) => dispatch({ type: 'ADD_KEYWORD', payload: kw }), [])
  const removeKeyword = useCallback((kw) => dispatch({ type: 'REMOVE_KEYWORD', payload: kw }), [])
  const addMentions = useCallback((mentions) => dispatch({ type: 'ADD_MENTIONS', payload: mentions }), [])
  const clearMentions = useCallback(() => dispatch({ type: 'CLEAR_MENTIONS' }), [])

  return (
    <StoreContext.Provider value={{ state, setApiKey, addKeyword, removeKeyword, addMentions, clearMentions }}>
      {children}
    </StoreContext.Provider>
  )
}

export function useStore() {
  const ctx = useContext(StoreContext)
  if (!ctx) throw new Error('useStore must be inside StoreProvider')
  return ctx
}

export function useDerivedData() {
  const { state } = useStore()
  const { mentions, brandKeywords } = state

  const volumeByPlatform = mentions.reduce((acc, m) => {
    acc[m.platform] = (acc[m.platform] || 0) + 1
    return acc
  }, {})

  const tagCounts = mentions.reduce((acc, m) => {
    acc[m.tag] = (acc[m.tag] || 0) + 1
    return acc
  }, {})

  const painPoints = mentions.filter((m) => m.tag === 'pain_point')
  const positiveSignals = mentions.filter((m) => m.tag === 'positive_signal')
  const neutralObservations = mentions.filter((m) => m.tag === 'neutral_observation')

  const riskMentions = mentions.filter((m) => m.riskFlags && m.riskFlags.length > 0)

  const painPointSummary = buildPainPointSummary(painPoints)
  const themes = extractThemes(mentions, brandKeywords)
  const platformColors = {
    twitter: '#1DA1F2',
    reddit: '#FF4500',
    instagram: '#E4405F',
    linkedin: '#0A66C2',
    nairaland: '#008000',
    facebook: '#1877F2',
    tiktok: '#FE2C55',
  }

  return {
    mentions,
    brandKeywords,
    volumeByPlatform,
    tagCounts,
    painPoints,
    positiveSignals,
    neutralObservations,
    riskMentions,
    painPointSummary,
    themes,
    platformColors,
    totalMentions: mentions.length,
  }
}

function buildPainPointSummary(painPoints) {
  if (painPoints.length === 0) return []

  const categories = [
    { label: 'Product Issues', keywords: ['bug', 'broken', 'error', 'glitch', 'crash', 'slow', 'performance'] },
    { label: 'Customer Support', keywords: ['support', 'help', 'agent', 'service', 'response'] },
    { label: 'Pricing', keywords: ['price', 'cost', 'expensive', 'cheap', 'billing', 'subscription', 'pay'] },
    { label: 'Feature Requests', keywords: ['wish', 'need', 'add', 'missing', 'feature', 'would be nice'] },
    { label: 'User Experience', keywords: ['ux', 'ui', 'interface', 'confus', 'difficult', 'hard to', 'clunky'] },
  ]

  return categories
    .map((cat) => {
      const matched = painPoints.filter((p) => cat.keywords.some((k) => p.text.toLowerCase().includes(k)))
      return matched.length > 0 ? { label: cat.label, count: matched.length, examples: matched.slice(0, 3).map((m) => m.text.slice(0, 80)) } : null
    })
    .filter(Boolean)
    .sort((a, b) => b.count - a.count)
}

function extractThemes(mentions, brandKeywords) {
  if (mentions.length === 0) return []

  const themePatterns = [
    { label: 'Pricing & Value', keywords: ['price', 'cost', 'expensive', 'cheap', 'value', 'worth', 'billing', 'subscrib'] },
    { label: 'Customer Support', keywords: ['support', 'help', 'agent', 'cs', 'service', 'response time'] },
    { label: 'Product Quality', keywords: ['quality', 'reliable', 'stable', 'solid', 'well made', 'built'] },
    { label: 'Competitor Talk', keywords: ['competitor', 'alternative', 'switch', 'migrat', 'vs ', 'compared to'] },
    { label: 'Brand Sentiment', keywords: [...brandKeywords.map((k) => k.toLowerCase()), 'brand', 'company', 'team'] },
    { label: 'Feature Requests', keywords: ['feature', 'would love', 'wish', 'need', 'add', 'missing', 'roadmap'] },
  ]

  return themePatterns
    .map((t) => {
      const matched = mentions.filter((m) => t.keywords.some((k) => m.text.toLowerCase().includes(k)))
      return matched.length > 0
        ? {
            label: t.label,
            count: matched.length,
            sentiment: averageSentiment(matched),
            examples: matched.slice(0, 2).map((m) => ({ text: m.text.slice(0, 60), sentiment: m.sentiment })),
          }
        : null
    })
    .filter(Boolean)
    .sort((a, b) => b.count - a.count)
}

function averageSentiment(mentions) {
  const map = { positive: 1, neutral: 0, negative: -1 }
  const avg = mentions.reduce((s, m) => s + (map[m.sentiment] ?? 0), 0) / mentions.length
  if (avg > 0.2) return 'positive'
  if (avg < -0.2) return 'negative'
  return 'neutral'
}
