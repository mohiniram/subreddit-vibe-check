import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// This plugin makes `npm run dev` behave the same as the deployed site:
// requests to /api/reddit are handled by a local server-side fetch (inside
// Vite's Node process), so there's no browser CORS issue during local
// development either, and no third-party proxy dependency.
function redditApiDevMiddleware() {
  return {
    name: 'reddit-api-dev-middleware',
    configureServer(server) {
      server.middlewares.use('/api/reddit', async (req, res) => {
        try {
          const url = new URL(req.url, 'http://localhost');
          const subreddit = url.searchParams.get('subreddit');
          const limit = url.searchParams.get('limit') || '50';

          if (!subreddit) {
            res.statusCode = 400;
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify({ error: 'Missing subreddit parameter' }));
            return;
          }

          const clean = subreddit.trim().replace(/^\/?(r\/)?/i, '');
          const targetUrl = `https://www.reddit.com/r/${encodeURIComponent(clean)}/hot.json?limit=${encodeURIComponent(limit)}`;

          const redditRes = await fetch(targetUrl, {
            headers: {
              Accept: 'application/json',
              'User-Agent': 'subreddit-vibe-check/1.0 (school assignment demo)',
            },
          });

          const data = await redditRes.json();
          res.statusCode = redditRes.status;
          res.setHeader('Content-Type', 'application/json');
          res.end(JSON.stringify(data));
        } catch (err) {
          res.statusCode = 502;
          res.setHeader('Content-Type', 'application/json');
          res.end(JSON.stringify({ error: `Failed to reach Reddit: ${err.message}` }));
        }
      });
    },
  };
}

export default defineConfig({
  plugins: [react(), redditApiDevMiddleware()],
})