// Vercel serverless function: /api/reddit
// This runs on Vercel's servers, not in the user's browser, so it is not
// subject to browser CORS restrictions and is not affected by the visitor's
// own network/firewall. It fetches Reddit's public hot-posts JSON and
// passes it straight through to the frontend.

export default async function handler(req, res) {
  const { subreddit, limit = '50' } = req.query;

  if (!subreddit) {
    res.status(400).json({ error: 'Missing subreddit parameter' });
    return;
  }

  const clean = String(subreddit).trim().replace(/^\/?(r\/)?/i, '');
  const targetUrl = `https://www.reddit.com/r/${encodeURIComponent(clean)}/hot.json?limit=${encodeURIComponent(limit)}`;

  try {
    const redditRes = await fetch(targetUrl, {
      headers: {
        Accept: 'application/json',
        // Reddit blocks requests with no/blank User-Agent.
        'User-Agent': 'subreddit-vibe-check/1.0 (school assignment demo)',
      },
    });

    if (!redditRes.ok) {
      res.status(redditRes.status).json({
        error: `Reddit responded with status ${redditRes.status}`,
      });
      return;
    }

    const data = await redditRes.json();
    res.status(200).json(data);
  } catch (err) {
    res.status(502).json({ error: `Failed to reach Reddit: ${err.message}` });
  }
}
