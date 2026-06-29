const CORS_PROXY = 'https://api.allorigins.win/raw?url='

export async function crawlPlatforms(platforms, keywords, xApiKey) {
  const results = []

  for (const platform of platforms) {
    try {
      let posts
      switch (platform) {
        case 'reddit':
          posts = await crawlReddit(keywords)
          break
        case 'twitter':
          posts = await crawlTwitter(keywords, xApiKey)
          break
        case 'nairaland':
          posts = await crawlNairaland(keywords)
          break
        case 'instagram':
          posts = simulateInstagram(keywords)
          break
        case 'facebook':
          posts = simulateFacebook(keywords)
          break
        case 'tiktok':
          posts = simulateTikTok(keywords)
          break
        default:
          posts = []
      }
      results.push(...posts.map((text) => ({ text, platform })))
    } catch (err) {
      console.error(`Failed to crawl ${platform}:`, err)
    }
  }

  return results
}

async function crawlReddit(keywords) {
  const query = encodeURIComponent(keywords.join(' '))
  const url = `https://www.reddit.com/search.json?q=${query}&limit=15&sort=relevance&t=year`

  const res = await fetch(url, {
    headers: { 'User-Agent': 'SocialListeningDashboard/1.0' },
  })
  if (!res.ok) throw new Error(`Reddit API error: ${res.status}`)

  const data = await res.json()
  return data.data.children
    .filter((c) => c.kind === 't3')
    .map((c) => c.data)
    .filter((p) => p.selftext || p.title)
    .map((p) => {
      const text = p.selftext
        ? `${p.title} — ${p.selftext.slice(0, 300)}`
        : p.title
      return text
    })
}

async function crawlTwitter(keywords, apiKey) {
  if (!apiKey) {
    return simulateTwitter(keywords)
  }

  try {
    const query = encodeURIComponent(keywords.join(' '))
    const url = `https://api.twitter.com/2/tweets/search/recent?query=${query}&max_results=15&tweet.fields=text`

    const res = await fetch(url, {
      headers: {
        Authorization: `Bearer ${apiKey}`,
      },
    })
    if (!res.ok) throw new Error(`X API error: ${res.status}`)

    const data = await res.json()
    return (data.data || []).map((t) => t.text)
  } catch (err) {
    console.error('X API failed, using simulated:', err)
    return simulateTwitter(keywords)
  }
}

async function crawlNairaland(keywords) {
  try {
    const query = encodeURIComponent(keywords.join('+'))
    const proxyUrl = `${CORS_PROXY}${encodeURIComponent(`https://www.nairaland.com/search/${query}/0/1/0`)}`

    const res = await fetch(proxyUrl, {
      signal: AbortSignal.timeout(8000),
    })
    if (!res.ok) throw new Error(`Proxy error: ${res.status}`)

    const html = await res.text()
    const posts = parseNairalandHtml(html)
    if (posts.length > 0) return posts

    throw new Error('No posts found from Nairaland search')
  } catch (err) {
    console.error('Nairaland crawl failed, using simulated:', err)
    return simulateNairaland(keywords)
  }
}

function parseNairalandHtml(html) {
  const posts = []
  const lines = html.split('\n')
  let capture = false

  for (const line of lines) {
    const trimmed = line.trim()
    if (trimmed.includes('searchatable')) capture = true
    if (!capture) continue
    if (trimmed.includes('</table>')) break

    if (trimmed.includes('<td class="nw"') || trimmed.includes('<td class="w"')) {
      const match = trimmed.match(/<a[^>]*>([^<]+)<\/a>/)
      if (match && match[1].trim()) {
        posts.push(match[1].trim())
      }
    }
  }

  return posts
}

function simulateTwitter(keywords) {
  const kw = keywords.join(' ')
  const topics = [
    `Just tried ${kw} for the first time and honestly I'm impressed. The UX is smooth and it just works.`,
    `Can't believe ${kw} raised their prices again. Looking for alternatives now.`,
    `${kw} customer support is actually responsive? I'm shook. Got a reply in 2 hours.`,
    `Hot take: ${kw} is underrated. Everyone sleeping on this while using overpriced alternatives.`,
    `The latest update to ${kw} broke my workflow. Anyone else experiencing crashes?`,
    `Finally switching from ${kw} to a cheaper option. The value just isn't there anymore.`,
    `${kw} team if you're reading this — please add dark mode. It's 2026.`,
    `Been using ${kw} for 3 years now and it's wild to see how much it's improved.`,
    `Anyone else having issues with ${kw}? The app keeps freezing on me.`,
    `${kw} is great but their documentation is terrible. Spent 2 hours figuring out basic setup.`,
    `Just discovered ${kw} through a friend's recommendation. Game changer for productivity.`,
    `Controversial opinion: ${kw} is better than the market leader and nobody talks about it.`,
    `The ${kw} community on here is incredibly helpful. Solved my issue in minutes.`,
    `Thinking about building a project with ${kw}. Any tips for beginners?`,
    `${kw} needs to fix their mobile app. Desktop is fine but mobile is unusable.`,
  ]
  return topics.slice(0, 8 + Math.floor(Math.random() * 4))
}

function simulateInstagram(keywords) {
  const kw = keywords.join(' ')
  return [
    `Obsessed with @${keywords[0]?.toLowerCase() || 'brand'} new collection! 🔥 The quality is unmatched. #loveit`,
    `Does anyone know if ${kw} is worth the hype? Thinking of buying but want honest reviews.`,
    `Finally unboxing my ${kw} order and it's everything I hoped for! Link in bio for review 🎁`,
    `Had a terrible experience with ${kw} customer service today. 3 weeks and no resolution. Smh.`,
    `${kw} just dropped something new and I'm HERE for it. The design team is killing it.`,
    `Can we talk about ${kw} packaging? So aesthetic! Almost don't want to open it 😍`,
    `Unpopular opinion: ${kw} used to be better before they got popular. Quality has dipped.`,
    `Tag a friend who needs to check out ${kw}. Trust me, you won't regret it.`,
    `${kw} restock alert! Been waiting months for this. Don't sleep on it.`,
    `Honest review of ${kw}: good product but overpriced. You're paying for the name at this point.`,
  ]
}

function simulateFacebook(keywords) {
  const kw = keywords.join(' ')
  return [
    `Has anyone tried ${kw}? Looking for recommendations before I commit. Share your experience below!`,
    `⚠️ PSA: ${kw} changed their terms of service. Make sure you review the update before continuing to use it.`,
    `Just joined a ${kw} users group and the tips people share are incredible. Learning so much!`,
    `My experience with ${kw} has been mixed. Great product but their support team is impossible to reach.`,
    `Selling my barely used ${kw} subscription. DM me if interested. Moving to a different platform.`,
    `Can anyone recommend alternatives to ${kw}? Their price hike is making me rethink my budget.`,
    `${kw} just announced a major partnership deal. Bullish on their future!`,
    `Warning: ${kw} scam alert! Fake accounts pretending to be them are reaching out. Stay safe everyone.`,
    `Finally got my team to adopt ${kw} and productivity has never been higher. Great investment.`,
    `Shared my ${kw} setup in the group. Check it out and let me know what you think!`,
  ]
}

function simulateTikTok(keywords) {
  const kw = keywords.join(' ')
  return [
    `POV: You just discovered ${kw} and now you can't stop using it #ProductivityHack #GameChanger`,
    `Wait for it... ${kw} just released something insane 🔥 #TechTok #Innovation`,
    `Replying to @user: You asked about ${kw} — here's my honest review after 6 months of use...`,
    `Day 1 of using ${kw} and I'm already seeing results #ConsistencyIsKey #Growth`,
    `Nobody: ... Absolutely nobody: ... ${kw}: drops the most fire feature of 2026 💀`,
    `I replaced ALL my tools with just ${kw} and here's what happened... #Minimalist #Efficiency`,
    `Trying the viral ${kw} hack everyone's talking about. Did it work? 👀 #ViralHack`,
    `How I make money using ${kw} — full breakdown in bio 📈 #SideHustle #PassiveIncome`,
    `The ${kw} glow up is REAL. Version 1.0 vs now. The transformation is insane 😱`,
    `My mutuals need to get on ${kw} rn. It's literally the best thing since sliced bread #NotSponsored`,
    `Dance trend but make it about ${kw} — corporate accounts on here are wildin' 😂 #BrandTok`,
    `Unpopular opinion: ${kw} is overhyped. There, I said it. #UnpopularOpinion #HotTake`,
    `Y'all gatekept ${kw} for too long 😤 This changed my workflow completely #DevTok`,
    `Started using ${kw} on Monday. It's now Friday and I'm obsessed. Halp. #Addicted #NewFavorite`,
    `Swipe for the ${kw} transformation ➡️ Before: chaos. After: organized. Worth every penny.`,
  ]
}

function simulateNairaland(keywords) {
  const kw = keywords.join(' ')
  return [
    `Please I want to know if ${kw} is legit. I dey see plenty ads but I no trust am. Anybody use am before?`,
    `${kw} versus competitors: which one better for Nigerian market? Need advice.`,
    `My experience with ${kw} so far after 6 months. The good, bad, and ugly. Long thread 🧵`,
    `CC: @mods — Why ${kw} dey advertise for free on this forum? Make we talk about am.`,
    `Business owners: anyone using ${kw} for their company? How e take be?`,
    `${kw} just launched for Naija customers! Finally! But the pricing sef... 🤔`,
    `See my review of ${kw} for those wey dey consider am. Personally I think e better pass competitors.`,
    `This ${kw} matter don tire me. Their customer service no dey pick calls. Any alternative?`,
    `${kw} data consumption is too much. Any settings to reduce am?`,
    `Breaking: ${kw} partnership with Nigerian companies announced today. Big things loading 🇳🇬`,
  ]
}
