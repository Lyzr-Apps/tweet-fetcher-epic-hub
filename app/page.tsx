'use client'

import { useState, useCallback } from 'react'
import { FaSearch, FaRetweet, FaHeart, FaTwitter, FaTimes, FaCalendarAlt, FaSync, FaUser } from 'react-icons/fa'
import { callAIAgent } from '@/lib/aiAgent'

// --- TypeScript Interfaces ---

interface TweetItem {
  tweet_text: string
  author_name: string
  author_handle: string
  timestamp: string
  retweet_count: number
  like_count: number
}

interface AgentResult {
  summary: string
  data: {
    query: string
    total_results: number
  }
  items: TweetItem[]
}

interface ParsedAgentResponse {
  status: string
  result: AgentResult
  metadata: {
    agent_name: string
    timestamp: string
  }
}

// --- Theme Constants ---

const theme = {
  bg: 'hsl(225, 45%, 6%)',
  fg: 'hsl(210, 40%, 95%)',
  card: 'hsl(225, 50%, 12%)',
  cardFg: 'hsl(210, 40%, 95%)',
  primary: 'hsl(210, 100%, 65%)',
  primaryFg: 'hsl(225, 45%, 8%)',
  secondary: 'hsl(225, 40%, 18%)',
  secondaryFg: 'hsl(210, 40%, 95%)',
  accent: 'hsl(142, 65%, 45%)',
  muted: 'hsl(225, 35%, 20%)',
  mutedFg: 'hsl(210, 30%, 60%)',
  border: 'hsl(225, 35%, 22%)',
  input: 'hsl(225, 35%, 25%)',
  ring: 'hsl(210, 100%, 65%)',
  destructive: 'hsl(0, 65%, 45%)',
}

// --- Sample Data ---

const sampleTweets: TweetItem[] = [
  {
    tweet_text: 'Christos Theofilis - Artificial intelligence (AI) Christos Theofilis - computer art, digital art, new media art https://t.co/6y4HZmubLI',
    author_name: 'Christos Theofilis Visual Artist',
    author_handle: 'visual48566',
    timestamp: '2026-02-09 14:23:41 UTC',
    retweet_count: 0,
    like_count: 0,
  },
  {
    tweet_text: 'RT @verge: New York is considering two bills to rein in the AI industry https://t.co/fOtM5f9SuO',
    author_name: 'SamAwx7',
    author_handle: 'Sam28048595',
    timestamp: '2026-02-09 14:23:20 UTC',
    retweet_count: 12,
    like_count: 0,
  },
  {
    tweet_text: 'Artificial Intelligence for Animal Sciences (AI4AS) Conference - Abstract Submission deadline is approaching: February 15th!',
    author_name: 'EAAPofficial',
    author_handle: 'EAAPofficial',
    timestamp: '2026-02-09 14:23:12 UTC',
    retweet_count: 0,
    like_count: 0,
  },
  {
    tweet_text: 'RT @manhhuynh2310: Good evening Fam. In today\'s rapidly developing digital age, artificial intelligence is transforming the way people create...',
    author_name: 'Iqra Sohail',
    author_handle: '0x_Iqra1',
    timestamp: '2026-02-09 14:23:01 UTC',
    retweet_count: 98,
    like_count: 0,
  },
  {
    tweet_text: 'All Paid Courses (Free for First 4500 People) - newly released: 1. Artificial Intelligence 2. Machine Learning 3. Cloud Computing...',
    author_name: 'Mahesh Nune',
    author_handle: 'MaheshNune65',
    timestamp: '2026-02-09 14:23:09 UTC',
    retweet_count: 48,
    like_count: 0,
  },
]

const sampleSummary = '10 recent tweets mentioning artificial intelligence, including discussions of AI in art, conferences, industry regulation, and free resources.'

// --- Helper Functions ---

function formatTimestamp(ts: string): string {
  try {
    const date = new Date(ts)
    if (isNaN(date.getTime())) return ts
    const now = new Date()
    const diffMs = now.getTime() - date.getTime()
    const diffMins = Math.floor(diffMs / 60000)
    if (diffMins < 1) return 'just now'
    if (diffMins < 60) return `${diffMins}m ago`
    const diffHours = Math.floor(diffMins / 60)
    if (diffHours < 24) return `${diffHours}h ago`
    const diffDays = Math.floor(diffHours / 24)
    if (diffDays < 7) return `${diffDays}d ago`
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
  } catch {
    return ts
  }
}

function getInitials(name: string): string {
  if (!name) return '?'
  const parts = name.split(' ').filter(Boolean)
  if (parts.length === 0) return '?'
  if (parts.length === 1) return parts[0].charAt(0).toUpperCase()
  return (parts[0].charAt(0) + parts[parts.length - 1].charAt(0)).toUpperCase()
}

function formatCount(n: number): string {
  if (typeof n !== 'number' || isNaN(n)) return '0'
  if (n >= 1000000) return (n / 1000000).toFixed(1) + 'M'
  if (n >= 1000) return (n / 1000).toFixed(1) + 'K'
  return String(n)
}

// --- Helper Components ---

function SkeletonCard() {
  return (
    <div
      style={{
        background: 'rgba(30, 38, 65, 0.65)',
        backdropFilter: 'blur(24px)',
        WebkitBackdropFilter: 'blur(24px)',
        border: '1px solid rgba(255,255,255,0.1)',
        borderRadius: '1rem',
        padding: '1.25rem',
        marginBottom: '0.75rem',
      }}
    >
      <div style={{ display: 'flex', gap: '0.75rem' }}>
        <div
          style={{
            width: 44,
            height: 44,
            borderRadius: '50%',
            background: theme.muted,
            animation: 'pulse-skeleton 1.5s ease-in-out infinite',
          }}
        />
        <div style={{ flex: 1 }}>
          <div
            style={{
              height: 14,
              width: '40%',
              background: theme.muted,
              borderRadius: 6,
              marginBottom: 8,
              animation: 'pulse-skeleton 1.5s ease-in-out infinite',
            }}
          />
          <div
            style={{
              height: 12,
              width: '25%',
              background: theme.muted,
              borderRadius: 6,
              animation: 'pulse-skeleton 1.5s ease-in-out infinite',
            }}
          />
        </div>
      </div>
      <div style={{ marginTop: '0.75rem' }}>
        <div
          style={{
            height: 14,
            width: '100%',
            background: theme.muted,
            borderRadius: 6,
            marginBottom: 8,
            animation: 'pulse-skeleton 1.5s ease-in-out infinite',
          }}
        />
        <div
          style={{
            height: 14,
            width: '85%',
            background: theme.muted,
            borderRadius: 6,
            marginBottom: 8,
            animation: 'pulse-skeleton 1.5s ease-in-out infinite',
          }}
        />
        <div
          style={{
            height: 14,
            width: '60%',
            background: theme.muted,
            borderRadius: 6,
            animation: 'pulse-skeleton 1.5s ease-in-out infinite',
          }}
        />
      </div>
      <div style={{ display: 'flex', gap: '1.5rem', marginTop: '1rem' }}>
        <div
          style={{
            height: 12,
            width: 50,
            background: theme.muted,
            borderRadius: 6,
            animation: 'pulse-skeleton 1.5s ease-in-out infinite',
          }}
        />
        <div
          style={{
            height: 12,
            width: 50,
            background: theme.muted,
            borderRadius: 6,
            animation: 'pulse-skeleton 1.5s ease-in-out infinite',
          }}
        />
      </div>
    </div>
  )
}

function TweetCard({ tweet }: { tweet: TweetItem }) {
  const authorName = tweet?.author_name ?? 'Unknown'
  const handle = tweet?.author_handle ?? 'unknown'
  const text = tweet?.tweet_text ?? ''
  const ts = tweet?.timestamp ?? ''
  const retweets = typeof tweet?.retweet_count === 'number' ? tweet.retweet_count : 0
  const likes = typeof tweet?.like_count === 'number' ? tweet.like_count : 0

  return (
    <div
      style={{
        background: 'rgba(30, 38, 65, 0.65)',
        backdropFilter: 'blur(24px)',
        WebkitBackdropFilter: 'blur(24px)',
        border: '1px solid rgba(255,255,255,0.15)',
        borderRadius: '1rem',
        padding: '1.25rem',
        marginBottom: '0.75rem',
        transition: 'all 0.2s ease',
        cursor: 'default',
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.border = '1px solid rgba(255,255,255,0.3)'
        e.currentTarget.style.boxShadow = '0 8px 32px rgba(0,0,0,0.3)'
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.border = '1px solid rgba(255,255,255,0.15)'
        e.currentTarget.style.boxShadow = 'none'
      }}
    >
      <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'flex-start' }}>
        <div
          style={{
            width: 44,
            height: 44,
            borderRadius: '50%',
            background: 'linear-gradient(135deg, hsl(210, 100%, 65%), hsl(142, 65%, 45%))',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
            fontSize: '0.8rem',
            fontWeight: 700,
            color: theme.primaryFg,
            letterSpacing: '0.02em',
          }}
        >
          {getInitials(authorName)}
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
            <span style={{ fontWeight: 700, color: theme.fg, fontSize: '0.95rem', lineHeight: 1.3 }}>
              {authorName}
            </span>
            <span style={{ color: theme.mutedFg, fontSize: '0.85rem' }}>
              @{handle.replace(/^@/, '')}
            </span>
            <span style={{ color: 'hsl(225, 35%, 30%)', fontSize: '0.85rem' }}>--</span>
            <span style={{ color: theme.mutedFg, fontSize: '0.82rem' }}>
              {formatTimestamp(ts)}
            </span>
          </div>
          <div
            style={{
              color: theme.cardFg,
              fontSize: '0.93rem',
              lineHeight: 1.55,
              marginTop: '0.5rem',
              letterSpacing: '-0.01em',
              wordBreak: 'break-word',
            }}
          >
            {text}
          </div>
          <div style={{ display: 'flex', gap: '1.5rem', marginTop: '0.75rem' }}>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.4rem',
                color: retweets > 0 ? theme.accent : theme.mutedFg,
                fontSize: '0.85rem',
                transition: 'color 0.15s',
              }}
            >
              <FaRetweet size={15} />
              <span>{formatCount(retweets)}</span>
            </div>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.4rem',
                color: likes > 0 ? theme.destructive : theme.mutedFg,
                fontSize: '0.85rem',
                transition: 'color 0.15s',
              }}
            >
              <FaHeart size={13} />
              <span>{formatCount(likes)}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

// --- Main Page Component ---

export default function Home() {
  const [query, setQuery] = useState('')
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [tweets, setTweets] = useState<TweetItem[]>([])
  const [summary, setSummary] = useState('')
  const [totalResults, setTotalResults] = useState(0)
  const [searchedQuery, setSearchedQuery] = useState('')
  const [hasSearched, setHasSearched] = useState(false)
  const [showSampleData, setShowSampleData] = useState(false)
  const [activeAgentId, setActiveAgentId] = useState<string | null>(null)

  const AGENT_ID = '6989ed9dd23e37d4cef3e2a0'

  const handleSearch = useCallback(async () => {
    if (!query.trim()) return
    setLoading(true)
    setError(null)
    setHasSearched(true)
    setSearchedQuery(query.trim())
    setActiveAgentId(AGENT_ID)

    let message = `Search for recent tweets about ${query.trim()}`
    if (startDate) message += ` from ${startDate}`
    if (endDate) message += ` to ${endDate}`

    try {
      const apiResponse = await callAIAgent(message, AGENT_ID)

      if (apiResponse.success && apiResponse.response) {
        let parsed: ParsedAgentResponse | null = null

        // Pattern 1: response.result contains the data directly with items
        const rawResult = (apiResponse.response as Record<string, unknown>)?.result
        if (rawResult && typeof rawResult === 'object' && (rawResult as Record<string, unknown>)?.items) {
          const agentResult = rawResult as unknown as AgentResult
          const items = Array.isArray(agentResult?.items) ? agentResult.items : []
          setTweets(items)
          setSummary(agentResult?.summary ?? '')
          setTotalResults(agentResult?.data?.total_results ?? items.length)
        } else if (rawResult && typeof rawResult === 'object' && (rawResult as Record<string, unknown>)?.result) {
          // Pattern 2: result wraps another result (nested)
          const nested = (rawResult as Record<string, unknown>).result as AgentResult
          const items = Array.isArray(nested?.items) ? nested.items : []
          setTweets(items)
          setSummary(nested?.summary ?? '')
          setTotalResults(nested?.data?.total_results ?? items.length)
        } else if (typeof apiResponse.response === 'string') {
          // Pattern 3: response is a JSON string
          try {
            parsed = JSON.parse(apiResponse.response as string)
            if (parsed?.status === 'success' && parsed?.result) {
              const items = Array.isArray(parsed.result?.items) ? parsed.result.items : []
              setTweets(items)
              setSummary(parsed.result?.summary ?? '')
              setTotalResults(parsed.result?.data?.total_results ?? items.length)
            }
          } catch {
            setError('Failed to parse agent response.')
          }
        } else if ((apiResponse as Record<string, unknown>).raw_response && typeof (apiResponse as Record<string, unknown>).raw_response === 'string') {
          // Pattern 4: raw_response fallback
          try {
            parsed = JSON.parse((apiResponse as Record<string, unknown>).raw_response as string)
            if (parsed?.status === 'success' && parsed?.result) {
              const items = Array.isArray(parsed.result?.items) ? parsed.result.items : []
              setTweets(items)
              setSummary(parsed.result?.summary ?? '')
              setTotalResults(parsed.result?.data?.total_results ?? items.length)
            }
          } catch {
            setError('Failed to parse agent response.')
          }
        } else {
          // Pattern 5: Try treating the entire response as the data
          const resp = apiResponse.response as Record<string, unknown>
          if (resp?.summary && Array.isArray(resp?.items)) {
            setTweets(resp.items as TweetItem[])
            setSummary((resp.summary as string) ?? '')
            setTotalResults((resp.data as Record<string, number>)?.total_results ?? (resp.items as TweetItem[]).length)
          } else {
            setTweets([])
            setSummary('')
            setTotalResults(0)
          }
        }
      } else {
        setError((apiResponse as Record<string, unknown>).error as string ?? 'Failed to fetch tweets. Please try again.')
      }
    } catch {
      setError('Failed to fetch tweets. Please try again.')
    } finally {
      setLoading(false)
      setActiveAgentId(null)
    }
  }, [query, startDate, endDate])

  const handleClear = useCallback(() => {
    setQuery('')
    setStartDate('')
    setEndDate('')
    setTweets([])
    setSummary('')
    setTotalResults(0)
    setSearchedQuery('')
    setHasSearched(false)
    setError(null)
  }, [])

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === 'Enter') {
        handleSearch()
      }
    },
    [handleSearch]
  )

  const displayTweets = showSampleData && !hasSearched ? sampleTweets : tweets
  const displaySummary = showSampleData && !hasSearched ? sampleSummary : summary
  const displayTotal = showSampleData && !hasSearched ? sampleTweets.length : totalResults
  const displayQuery = showSampleData && !hasSearched ? 'artificial intelligence' : searchedQuery
  const showResults = (showSampleData && !hasSearched) || hasSearched

  return (
    <div
      style={{
        minHeight: '100vh',
        background:
          'linear-gradient(145deg, hsl(225, 50%, 8%) 0%, hsl(240, 45%, 10%) 35%, hsl(260, 40%, 12%) 65%, hsl(225, 45%, 8%) 100%)',
        fontFamily: 'Inter, system-ui, -apple-system, sans-serif',
        color: theme.fg,
        letterSpacing: '-0.01em',
        lineHeight: 1.55,
      }}
    >
      {/* Header */}
      <header
        style={{
          position: 'sticky',
          top: 0,
          zIndex: 50,
          background: 'rgba(15, 18, 35, 0.85)',
          backdropFilter: 'blur(24px)',
          WebkitBackdropFilter: 'blur(24px)',
          borderBottom: '1px solid rgba(255,255,255,0.08)',
        }}
      >
        <div
          style={{
            maxWidth: 800,
            margin: '0 auto',
            padding: '0.85rem 1.25rem',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
            <div
              style={{
                width: 36,
                height: 36,
                borderRadius: '0.6rem',
                background: 'linear-gradient(135deg, hsl(210, 100%, 65%), hsl(200, 100%, 50%))',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: '0 4px 16px rgba(77, 166, 255, 0.25)',
              }}
            >
              <FaTwitter size={18} color="hsl(225, 45%, 8%)" />
            </div>
            <span
              style={{
                fontSize: '1.15rem',
                fontWeight: 700,
                color: theme.fg,
              }}
            >
              Tweet Feed Viewer
            </span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
            <span style={{ fontSize: '0.8rem', color: theme.mutedFg, fontWeight: 500 }}>Sample Data</span>
            <button
              onClick={() => setShowSampleData((prev) => !prev)}
              style={{
                position: 'relative',
                width: 44,
                height: 24,
                borderRadius: 12,
                border: 'none',
                cursor: 'pointer',
                background: showSampleData ? theme.primary : theme.muted,
                transition: 'background 0.2s ease',
                outline: 'none',
              }}
              aria-label="Toggle sample data"
            >
              <div
                style={{
                  position: 'absolute',
                  top: 2,
                  left: showSampleData ? 22 : 2,
                  width: 20,
                  height: 20,
                  borderRadius: '50%',
                  background: '#fff',
                  transition: 'left 0.2s ease',
                  boxShadow: '0 1px 4px rgba(0,0,0,0.3)',
                }}
              />
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main style={{ maxWidth: 800, margin: '0 auto', padding: '1.5rem 1.25rem 3rem' }}>
        {/* Search Section */}
        <div
          style={{
            background: 'rgba(30, 38, 65, 0.65)',
            backdropFilter: 'blur(24px)',
            WebkitBackdropFilter: 'blur(24px)',
            border: '1px solid rgba(255,255,255,0.12)',
            borderRadius: '1rem',
            padding: '1.5rem',
            marginBottom: '1.5rem',
            boxShadow: '0 8px 32px rgba(0,0,0,0.2)',
          }}
        >
          {/* Search Input */}
          <div style={{ position: 'relative', marginBottom: '1rem' }}>
            <FaSearch
              size={16}
              style={{
                position: 'absolute',
                left: 14,
                top: '50%',
                transform: 'translateY(-50%)',
                color: theme.mutedFg,
                pointerEvents: 'none',
              }}
            />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Search by @username or keywords..."
              style={{
                width: '100%',
                padding: '0.85rem 1rem 0.85rem 2.6rem',
                background: theme.input,
                border: `1px solid ${theme.border}`,
                borderRadius: '0.75rem',
                color: theme.fg,
                fontSize: '0.95rem',
                outline: 'none',
                transition: 'border-color 0.2s, box-shadow 0.2s',
                fontFamily: 'inherit',
                letterSpacing: '-0.01em',
              }}
              onFocus={(e) => {
                e.currentTarget.style.borderColor = theme.ring
                e.currentTarget.style.boxShadow = '0 0 0 3px rgba(77, 166, 255, 0.15)'
              }}
              onBlur={(e) => {
                e.currentTarget.style.borderColor = theme.border
                e.currentTarget.style.boxShadow = 'none'
              }}
            />
          </div>

          {/* Date Range */}
          <div style={{ display: 'flex', gap: '0.75rem', marginBottom: '1rem', flexWrap: 'wrap' }}>
            <div style={{ flex: 1, minWidth: 160 }}>
              <label
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.4rem',
                  fontSize: '0.78rem',
                  color: theme.mutedFg,
                  marginBottom: '0.35rem',
                  fontWeight: 500,
                }}
              >
                <FaCalendarAlt size={11} />
                Start Date
              </label>
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                style={{
                  width: '100%',
                  padding: '0.6rem 0.75rem',
                  background: theme.input,
                  border: `1px solid ${theme.border}`,
                  borderRadius: '0.6rem',
                  color: theme.fg,
                  fontSize: '0.85rem',
                  outline: 'none',
                  fontFamily: 'inherit',
                  transition: 'border-color 0.2s',
                }}
                onFocus={(e) => {
                  e.currentTarget.style.borderColor = theme.ring
                }}
                onBlur={(e) => {
                  e.currentTarget.style.borderColor = theme.border
                }}
              />
            </div>
            <div style={{ flex: 1, minWidth: 160 }}>
              <label
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.4rem',
                  fontSize: '0.78rem',
                  color: theme.mutedFg,
                  marginBottom: '0.35rem',
                  fontWeight: 500,
                }}
              >
                <FaCalendarAlt size={11} />
                End Date
              </label>
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                style={{
                  width: '100%',
                  padding: '0.6rem 0.75rem',
                  background: theme.input,
                  border: `1px solid ${theme.border}`,
                  borderRadius: '0.6rem',
                  color: theme.fg,
                  fontSize: '0.85rem',
                  outline: 'none',
                  fontFamily: 'inherit',
                  transition: 'border-color 0.2s',
                }}
                onFocus={(e) => {
                  e.currentTarget.style.borderColor = theme.ring
                }}
                onBlur={(e) => {
                  e.currentTarget.style.borderColor = theme.border
                }}
              />
            </div>
          </div>

          {/* Action Buttons */}
          <div style={{ display: 'flex', gap: '0.75rem' }}>
            <button
              onClick={handleSearch}
              disabled={loading || !query.trim()}
              style={{
                flex: 1,
                padding: '0.75rem 1.25rem',
                background: loading
                  ? 'hsl(210, 60%, 40%)'
                  : 'linear-gradient(135deg, hsl(210, 100%, 60%), hsl(210, 100%, 50%))',
                color: theme.primaryFg,
                border: 'none',
                borderRadius: '0.75rem',
                fontSize: '0.92rem',
                fontWeight: 600,
                cursor: loading ? 'not-allowed' : 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '0.5rem',
                transition: 'all 0.2s',
                fontFamily: 'inherit',
                boxShadow: loading ? 'none' : '0 4px 16px rgba(77, 166, 255, 0.2)',
                opacity: !query.trim() ? 0.5 : 1,
              }}
            >
              {loading ? (
                <>
                  <FaSync size={14} style={{ animation: 'spin-icon 1s linear infinite' }} />
                  Searching...
                </>
              ) : (
                <>
                  <FaSearch size={14} />
                  Search Tweets
                </>
              )}
            </button>
            <button
              onClick={handleClear}
              style={{
                padding: '0.75rem 1.25rem',
                background: theme.secondary,
                color: theme.secondaryFg,
                border: `1px solid ${theme.border}`,
                borderRadius: '0.75rem',
                fontSize: '0.92rem',
                fontWeight: 500,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '0.4rem',
                transition: 'all 0.2s',
                fontFamily: 'inherit',
              }}
            >
              <FaTimes size={13} />
              Clear
            </button>
          </div>
        </div>

        {/* Error State */}
        {error && (
          <div
            style={{
              background: 'rgba(153, 27, 27, 0.2)',
              border: '1px solid rgba(220, 38, 38, 0.3)',
              borderRadius: '1rem',
              padding: '1rem 1.25rem',
              marginBottom: '1rem',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '1rem',
            }}
          >
            <span style={{ color: 'hsl(0, 80%, 70%)', fontSize: '0.9rem' }}>{error}</span>
            <button
              onClick={handleSearch}
              style={{
                padding: '0.45rem 0.85rem',
                background: theme.destructive,
                color: '#fff',
                border: 'none',
                borderRadius: '0.5rem',
                fontSize: '0.82rem',
                fontWeight: 500,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '0.35rem',
                whiteSpace: 'nowrap',
                fontFamily: 'inherit',
              }}
            >
              <FaSync size={11} />
              Retry
            </button>
          </div>
        )}

        {/* Loading Skeletons */}
        {loading && (
          <div>
            <div
              style={{
                height: 14,
                width: 200,
                background: theme.muted,
                borderRadius: 6,
                marginBottom: '1rem',
                animation: 'pulse-skeleton 1.5s ease-in-out infinite',
              }}
            />
            <SkeletonCard />
            <SkeletonCard />
            <SkeletonCard />
            <SkeletonCard />
          </div>
        )}

        {/* Empty State (no search performed, sample data off) */}
        {!loading && !hasSearched && !showSampleData && (
          <div style={{ textAlign: 'center', padding: '4rem 1.5rem' }}>
            <div
              style={{
                width: 72,
                height: 72,
                borderRadius: '50%',
                background: 'rgba(30, 38, 65, 0.65)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                margin: '0 auto 1.25rem',
                border: '1px solid rgba(255,255,255,0.1)',
              }}
            >
              <FaTwitter size={30} color={theme.primary} />
            </div>
            <div
              style={{
                fontSize: '1.35rem',
                fontWeight: 700,
                color: theme.fg,
                marginBottom: '0.5rem',
              }}
            >
              Search Twitter in Real Time
            </div>
            <div
              style={{
                color: theme.mutedFg,
                fontSize: '0.92rem',
                maxWidth: 420,
                margin: '0 auto 1.5rem',
                lineHeight: 1.6,
              }}
            >
              Enter a @username, keyword, or hashtag to discover the latest tweets. You can optionally
              filter by date range to narrow results.
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', justifyContent: 'center' }}>
              {['artificial intelligence', '@elonmusk', '#technology', 'climate change'].map(
                (suggestion) => (
                  <button
                    key={suggestion}
                    onClick={() => setQuery(suggestion)}
                    style={{
                      padding: '0.4rem 0.85rem',
                      background: 'rgba(30, 38, 65, 0.65)',
                      border: '1px solid rgba(255,255,255,0.12)',
                      borderRadius: '2rem',
                      color: theme.primary,
                      fontSize: '0.82rem',
                      cursor: 'pointer',
                      fontFamily: 'inherit',
                      transition: 'all 0.15s',
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.background = 'rgba(77, 166, 255, 0.15)'
                      e.currentTarget.style.borderColor = 'rgba(77, 166, 255, 0.3)'
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.background = 'rgba(30, 38, 65, 0.65)'
                      e.currentTarget.style.borderColor = 'rgba(255,255,255,0.12)'
                    }}
                  >
                    {suggestion}
                  </button>
                )
              )}
            </div>
          </div>
        )}

        {/* Results Section */}
        {!loading && showResults && (
          <div>
            {/* Results Header */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginBottom: '0.75rem',
                flexWrap: 'wrap',
                gap: '0.5rem',
              }}
            >
              <div style={{ fontSize: '0.88rem', color: theme.mutedFg }}>
                {'Found '}
                <span style={{ color: theme.primary, fontWeight: 600 }}>{displayTotal}</span>
                {' tweets for '}
                <span style={{ color: theme.fg, fontWeight: 600 }}>
                  {'\u0027'}
                  {displayQuery}
                  {'\u0027'}
                </span>
              </div>
              {showSampleData && !hasSearched && (
                <span
                  style={{
                    fontSize: '0.72rem',
                    color: theme.accent,
                    background: 'rgba(34, 197, 94, 0.1)',
                    padding: '0.2rem 0.6rem',
                    borderRadius: '2rem',
                    fontWeight: 500,
                    border: '1px solid rgba(34, 197, 94, 0.2)',
                  }}
                >
                  SAMPLE DATA
                </span>
              )}
            </div>

            {/* Summary */}
            {displaySummary && (
              <div
                style={{
                  background: 'rgba(30, 38, 65, 0.5)',
                  border: '1px solid rgba(255,255,255,0.08)',
                  borderRadius: '0.75rem',
                  padding: '0.85rem 1rem',
                  marginBottom: '1rem',
                }}
              >
                <div style={{ color: theme.mutedFg, fontSize: '0.87rem', lineHeight: 1.6 }}>
                  {displaySummary}
                </div>
              </div>
            )}

            {/* No Results */}
            {displayTweets.length === 0 && !loading && hasSearched && (
              <div style={{ textAlign: 'center', padding: '3rem 1.5rem' }}>
                <FaSearch size={28} color={theme.mutedFg} style={{ marginBottom: '0.75rem' }} />
                <div style={{ color: theme.mutedFg, fontSize: '0.95rem' }}>
                  No tweets found for this search. Try different keywords or date range.
                </div>
              </div>
            )}

            {/* Tweet Feed */}
            {Array.isArray(displayTweets) &&
              displayTweets.map((tweet, index) => (
                <TweetCard key={`${tweet?.author_handle ?? 'tweet'}-${index}`} tweet={tweet} />
              ))}
          </div>
        )}

        {/* Agent Info Card */}
        <div
          style={{
            marginTop: '2rem',
            background: 'rgba(30, 38, 65, 0.4)',
            border: '1px solid rgba(255,255,255,0.06)',
            borderRadius: '0.75rem',
            padding: '0.85rem 1rem',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <div
                style={{
                  width: 8,
                  height: 8,
                  borderRadius: '50%',
                  background: activeAgentId ? theme.accent : theme.mutedFg,
                  boxShadow: activeAgentId ? '0 0 8px rgba(34, 197, 94, 0.5)' : 'none',
                  transition: 'all 0.3s',
                }}
              />
              <span
                style={{
                  fontSize: '0.78rem',
                  fontWeight: 600,
                  color: theme.mutedFg,
                  textTransform: 'uppercase',
                  letterSpacing: '0.04em',
                }}
              >
                Agent
              </span>
            </div>
            <span
              style={{
                fontSize: '0.72rem',
                color: activeAgentId ? theme.accent : theme.mutedFg,
                fontWeight: 500,
              }}
            >
              {activeAgentId ? 'Processing...' : 'Ready'}
            </span>
          </div>
          <div style={{ marginTop: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <FaUser size={11} color={theme.mutedFg} />
            <span style={{ fontSize: '0.82rem', color: theme.fg, fontWeight: 500 }}>
              Twitter Search Agent
            </span>
            <span style={{ fontSize: '0.72rem', color: theme.mutedFg }}>
              -- Searches and retrieves recent tweets by username or keyword
            </span>
          </div>
        </div>
      </main>
    </div>
  )
}
