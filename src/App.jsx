import { useState } from 'react';
import { fetchHotPosts } from './reddit.js';
import { analyzeSentiment } from './sentiment.js';

const PRESETS = ['technology', 'science', 'worldnews', 'pics', 'gaming'];

function verdictFromScore(avg) {
  if (avg > 0.5) return 'Sunny — mostly upbeat titles';
  if (avg > 0.1) return 'Mild — leaning positive';
  if (avg >= -0.1) return 'Calm — mixed or neutral';
  if (avg >= -0.5) return 'Overcast — leaning negative';
  return 'Stormy — mostly negative titles';
}

export default function App() {
  const [subreddit, setSubreddit] = useState('');
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [searched, setSearched] = useState(false);

  async function runAnalysis(name) {
    const target = (name ?? subreddit).trim();
    if (!target) return;
    setLoading(true);
    setError('');
    setSearched(true);
    try {
      const rawPosts = await fetchHotPosts(target, 50);
      const analyzed = rawPosts.map((p) => ({
        ...p,
        sentiment: analyzeSentiment(p.title),
      }));
      setPosts(analyzed);
      setSubreddit(target);
    } catch (e) {
      setError(e.message || 'Something went wrong fetching that subreddit.');
      setPosts([]);
    } finally {
      setLoading(false);
    }
  }

  const total = posts.length;
  const positive = posts.filter((p) => p.sentiment.label === 'Positive').length;
  const negative = posts.filter((p) => p.sentiment.label === 'Negative').length;
  const neutral = total - positive - negative;
  const avgComparative = total
    ? posts.reduce((sum, p) => sum + p.sentiment.comparative, 0) / total
    : 0;
  // Map average comparative score (roughly -1..1 range in practice) to a 0-100 meter position.
  const meterPosition = Math.min(100, Math.max(0, 50 + avgComparative * 300));

  return (
    <div className="app">
      <p className="eyebrow">Reddit · Sentiment Analysis</p>
      <h1>The Subreddit Vibe Check</h1>
      <p className="subhead">
        Pull the 50 hottest posts from any subreddit and read the room —
        a quick, client-side sentiment forecast of what people are titling their posts right now.
      </p>

      <div className="search-row">
        <div className="input-group">
          <span className="r-prefix">r/</span>
          <input
            type="text"
            placeholder="technology"
            value={subreddit}
            onChange={(e) => setSubreddit(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && runAnalysis()}
          />
        </div>
        <button className="primary" onClick={() => runAnalysis()} disabled={loading}>
          {loading ? 'Checking…' : 'Check the vibe'}
        </button>
      </div>
      <p className="hint">
        Try: {PRESETS.map((p, i) => (
          <span key={p}>
            <a
              href="#"
              onClick={(e) => { e.preventDefault(); setSubreddit(p); runAnalysis(p); }}
              style={{ color: 'var(--cold)' }}
            >
              r/{p}
            </a>
            {i < PRESETS.length - 1 ? ', ' : ''}
          </span>
        ))}
      </p>

      {error && <div className="error-box">{error}</div>}

      {loading && <div className="loading-state">Fetching 50 hot posts and scoring titles…</div>}

      {!loading && searched && !error && total > 0 && (
        <>
          <div className="vibe-panel">
            <div className="vibe-panel-header">
              <h2>Overall vibe · r/{subreddit}</h2>
              <span className="vibe-verdict"><strong>{verdictFromScore(avgComparative)}</strong></span>
            </div>

            <div className="vibe-meter">
              <div className="vibe-marker" style={{ left: `${meterPosition}%` }} />
            </div>
            <div className="vibe-scale-labels">
              <span>Stormy</span>
              <span>Calm</span>
              <span>Sunny</span>
            </div>

            <div className="stat-row">
              <div className="stat pos">
                <div className="num">{positive}</div>
                <div className="label">Positive titles</div>
              </div>
              <div className="stat neu">
                <div className="num">{neutral}</div>
                <div className="label">Neutral titles</div>
              </div>
              <div className="stat neg">
                <div className="num">{negative}</div>
                <div className="label">Negative titles</div>
              </div>
            </div>
          </div>

          <p className="posts-header">All {total} posts</p>
          {posts.map((p) => (
            <div className="post-row" key={p.id}>
              <span className={`badge ${p.sentiment.label}`}>{p.sentiment.label}</span>
              <div className="post-content">
                <a className="post-title" href={p.url} target="_blank" rel="noreferrer">
                  {p.title}
                </a>
                <div className="post-meta">
                  ▲ {p.score} · {p.numComments} comments · u/{p.author} · score {p.sentiment.score}
                </div>
              </div>
            </div>
          ))}
        </>
      )}

      {!loading && searched && !error && total === 0 && (
        <div className="empty-state">No posts found for that subreddit.</div>
      )}
    </div>
  );
}
