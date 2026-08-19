# The Subreddit Vibe Check

A dashboard that fetches the top 50 "Hot" posts from any subreddit and runs
client-side sentiment analysis on the post titles.

- **Data source:** Reddit's public read-only endpoint `/r/{subreddit}/hot.json`
  (no login or API key required for this endpoint).
- **Sentiment analysis:** a lightweight lexicon-based scorer (`src/sentiment.js`)
  that runs entirely in the browser — no external API calls for scoring.
- **Frontend:** React + Vite.

## 1. Run it locally

You need [Node.js](https://nodejs.org) (v18+) installed.

```bash
npm install
npm run dev
```

This starts a local dev server (usually at `http://localhost:5173`). Open it
in your browser, type a subreddit name (e.g. `technology`), and click
"Check the vibe."

## 2. Push it to GitHub

```bash
git init
git add .
git commit -m "Initial commit: Subreddit Vibe Check"
```

Create a new empty repository on GitHub (github.com → New repository →
don't initialize with a README), then:

```bash
git remote add origin https://github.com/YOUR_USERNAME/subreddit-vibe-check.git
git branch -M main
git push -u origin main
```

That gives you your **source code link** for submission.

## 3. Deploy it live (Vercel — free, easiest)

1. Go to [vercel.com](https://vercel.com) and sign up/log in (you can use
   your GitHub account to log in).
2. Click **Add New → Project**.
3. Import the `subreddit-vibe-check` GitHub repo you just pushed.
4. Vercel auto-detects Vite. Leave the default settings:
   - Build command: `npm run build`
   - Output directory: `dist`
5. Click **Deploy**. In about a minute you'll get a live URL like
   `https://subreddit-vibe-check-yourname.vercel.app`.

That's your **project link** for submission.

### Alternative: Netlify

1. Go to [netlify.com](https://netlify.com) → **Add new site → Import an
   existing project** → connect GitHub → select the repo.
2. Build command: `npm run build`, Publish directory: `dist`.
3. Deploy.

## How the sentiment analysis works

`src/sentiment.js` uses an AFINN-style lexicon: a dictionary mapping common
English words to a polarity score from -5 (very negative) to +5 (very
positive). For each post title:

1. The title is lowercased and split into words.
2. Each word is looked up in the lexicon; matching words contribute their
   score to a running total.
3. Basic negation handling flips the score of the word right after "not",
   "never", etc. (so "not good" scores negative, not positive).
4. The total score is labeled **Positive**, **Negative**, or **Neutral**.

This runs entirely client-side with no external sentiment API, so it works
offline once the page is loaded and has no rate limits or API keys to manage.

## Project structure

```
subreddit-vibe-check/
├── index.html
├── package.json
├── vite.config.js
├── src/
│   ├── main.jsx        # React entry point
│   ├── App.jsx          # Main dashboard UI
│   ├── reddit.js        # Fetches hot posts from Reddit's public JSON endpoint
│   ├── sentiment.js      # Lexicon-based sentiment scorer
│   └── index.css        # Styling
└── README.md
```
