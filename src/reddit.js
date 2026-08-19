// Fetches the top "hot" posts from a subreddit.
//
// This calls our own /api/reddit endpoint instead of reddit.com directly.
// Browsers block cross-site requests to reddit.com from other websites
// (CORS policy), so instead the actual Reddit request happens server-side:
// - In production (Vercel): api/reddit.js, a serverless function.
// - In local dev (npm run dev): a Vite middleware in vite.config.js that
//   does the same thing.
// Either way, the request to Reddit happens on a server, not in your
// browser, so it isn't affected by CORS or by your local network/firewall.

export async function fetchHotPosts(subreddit, limit = 50) {
  const clean = subreddit.trim().replace(/^\/?(r\/)?/i, '');
  const url = `/api/reddit?subreddit=${encodeURIComponent(clean)}&limit=${limit}`;

  const res = await fetch(url, {
    headers: { Accept: 'application/json' },
  });

  const data = await res.json().catch(() => null);

  if (!res.ok) {
    throw new Error(data?.error || `Request failed (status ${res.status}).`);
  }
  if (data?.error) {
    throw new Error(`Subreddit "${clean}" not found or is private.`);
  }
  if (!data?.data?.children) {
    throw new Error(`Unexpected response for "${clean}" — it may not exist.`);
  }

  const posts = data.data.children.map((c) => ({
    id: c.data.id,
    title: c.data.title,
    author: c.data.author,
    score: c.data.score,
    numComments: c.data.num_comments,
    url: `https://reddit.com${c.data.permalink}`,
  }));

  return posts;
}
