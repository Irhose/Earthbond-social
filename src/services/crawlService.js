const CORS_PROXIES = [
  'https://api.allorigins.win/raw?url=',
  'https://corsproxy.io/?url=',
]

export async function crawlPlatforms(platforms, keywords, groqApiKey) {
  const results = []

  for (const platform of platforms) {
    let posts
    switch (platform) {
      case 'reddit':
        posts = await crawlReddit(keywords)
        break
      case 'twitter':
        posts = await crawlTwitter(keywords, groqApiKey)
        break
      case 'nairaland':
        posts = await crawlNairaland(keywords)
        break
      case 'instagram':
        posts = await crawlInstagram(keywords)
        break
      case 'facebook':
        posts = await crawlFacebook(keywords)
        break
      case 'tiktok':
        posts = await crawlTikTok(keywords)
        break
      default:
        posts = []
    }
    results.push(...posts.map((text) => ({ text, platform })))
  }

  return results
}

async function fetchViaProxy(url, retries = 2) {
  for (const proxy of CORS_PROXIES) {
    for (let attempt = 0; attempt <= retries; attempt++) {
      try {
        const proxyUrl = `${proxy}${encodeURIComponent(url)}`
        const res = await fetch(proxyUrl, {
          signal: AbortSignal.timeout(10000),
        })
        if (res.ok) return await res.text()
      } catch {
        // try next proxy or retry
      }
    }
  }
  throw new Error('All CORS proxies failed')
}

async function crawlReddit(keywords) {
  const query = encodeURIComponent(keywords.join(' '))
  const url = `https://www.reddit.com/search.json?q=${query}&limit=20&sort=relevance&t=year`

  const res = await fetch(url, {
    headers: { 'User-Agent': 'SocialListeningDashboard/1.0' },
  })
  if (!res.ok) throw new Error(`Reddit API error: ${res.status}`)

  const data = await res.json()
  const posts = data.data.children
    .filter((c) => c.kind === 't3')
    .map((c) => c.data)
    .filter((p) => p.selftext || p.title)
    .map((p) => {
      const text = p.selftext
        ? `${p.title} — ${p.selftext.slice(0, 300)}`
        : p.title
      return text
    })

  if (posts.length === 0) throw new Error('No Reddit results found')
  return posts
}

async function crawlTwitter(keywords, apiKey) {
  if (!apiKey) {
    throw new Error(
      'X/Twitter requires a Bearer token. Add it to the API Key field in the header ' +
      '(get one at developer.twitter.com). Otherwise, use the Crawl tab and skip X.'
    )
  }

  const query = encodeURIComponent(keywords.join(' '))
  const url = `https://api.twitter.com/2/tweets/search/recent?query=${query}&max_results=15&tweet.fields=text`

  const res = await fetch(url, {
    headers: { Authorization: `Bearer ${apiKey}` },
  })
  if (!res.ok) {
    const err = await res.text()
    throw new Error(`X API error (${res.status}): ${err}`)
  }

  const data = await res.json()
  const tweets = (data.data || []).map((t) => t.text)
  if (tweets.length === 0) throw new Error('No X/Twitter results found')
  return tweets
}

async function crawlNairaland(keywords) {
  const query = encodeURIComponent(keywords.join('+'))
  const searchUrl = `https://www.nairaland.com/search/${query}/0/1/0`

  try {
    const html = await fetchViaProxy(searchUrl)
    const posts = parseNairalandHtml(html)
    if (posts.length === 0) throw new Error('No posts found')
    return posts
  } catch (err) {
    throw new Error(`Nairaland crawl failed: ${err.message}`)
  }
}

function parseNairalandHtml(html) {
  const posts = []

  const titleRegex = /<a[^>]*href="[^"]*"[^>]*class="[^"]*search[^"]*"[^>]*>([^<]+)<\/a>/gi
  let match
  while ((match = titleRegex.exec(html)) !== null) {
    const text = match[1].trim()
    if (text && text.length > 10) posts.push(text)
  }

  if (posts.length === 0) {
    const simpleRegex = /<a\s+[^>]*>(?:[^<]{20,})<\/a>/gi
    while ((match = simpleRegex.exec(html)) !== null) {
      const text = match[0].replace(/<[^>]+>/g, '').trim()
      if (text && text.length > 10) posts.push(text)
    }
  }

  return [...new Set(posts)].slice(0, 20)
}

async function crawlInstagram(keywords) {
  throw new Error(
    'Instagram does not provide a public search API accessible from a browser. ' +
    'To crawl Instagram, you need a server-side backend with Meta Graph API access. ' +
    'The Paste tab will still accept Instagram posts manually.'
  )
}

async function crawlFacebook(keywords) {
  throw new Error(
    'Facebook does not provide a public search API accessible from a browser. ' +
    'To crawl Facebook, you need a server-side backend with Meta Graph API access. ' +
    'The Paste tab will still accept Facebook posts manually.'
  )
}

async function crawlTikTok(keywords) {
  throw new Error(
    'TikTok does not provide a public search API accessible from a browser. ' +
    'To crawl TikTok, you need a server-side backend with TikTok Business API access. ' +
    'The Paste tab will still accept TikTok posts manually.'
  )
}
