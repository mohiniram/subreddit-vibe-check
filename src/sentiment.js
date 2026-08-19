// Lightweight client-side sentiment analyzer.
// Uses an AFINN-style word -> score lexicon (scores from -5 to +5).
// This avoids needing any external network call or paid API for scoring.

const LEXICON = {
  amazing: 4, awesome: 4, awful: -3, bad: -3, beautiful: 3, best: 3,
  boring: -2, brilliant: 4, broken: -2, catastrophe: -4, celebrate: 3,
  chaos: -3, cheat: -3, collapse: -3, congrats: 3, congratulations: 3,
  controversy: -2, cool: 2, crash: -3, crazy: -1, cried: -2, crisis: -3,
  cruel: -3, damn: -2, danger: -2, dead: -3, death: -3, delight: 3,
  delighted: 4, devastating: -3, disaster: -3, disappointed: -2,
  disappointing: -2, disgraceful: -3, disgusting: -3, disturbing: -2,
  dominant: 2, dominate: 2, embarrassing: -2, epic: 3, error: -2,
  excellent: 4, excited: 3, exciting: 3, fail: -2, failed: -2,
  failure: -2, fantastic: 4, fear: -2, fired: -2, fraud: -4, fun: 3,
  funny: 2, gain: 1, genius: 3, glad: 2, glorious: 3, good: 2,
  great: 3, greatest: 3, grief: -3, gross: -2, hack: -2, hacked: -3,
  happy: 3, hate: -3, hated: -3, hero: 3, horrible: -3, horrific: -3,
  hurt: -2, ill: -2, illegal: -2, incredible: 4, injured: -2, insane: -1,
  joke: -1, joy: 3, kill: -3, killed: -3, laugh: 2, legend: 3,
  legendary: 4, lied: -2, lies: -2, lit: 2, loser: -3, lost: -2,
  love: 3, loved: 3, lovely: 3, low: -1, lucky: 2, mad: -2,
  masterpiece: 4, mess: -2, miracle: 3, mistake: -2, nervous: -1,
  nice: 2, nightmare: -3, outrage: -3, outrageous: -3, pain: -2,
  panic: -2, perfect: 4, plot: 0, positive: 2, pretty: 2, problem: -2,
  proud: 3, rage: -3, regret: -2, ridiculous: -2, robbery: -3,
  rude: -2, ruined: -3, sad: -2, savage: 1, scam: -3, scandal: -3,
  scary: -2, shame: -2, shocked: -1, shocking: -1, sick: -2, smart: 2,
  solid: 2, sorry: -1, spectacular: 4, stolen: -2, stunning: 3,
  stupid: -2, success: 3, successful: 3, suck: -2, sucks: -2, sad_face: -1,
  superb: 4, terrible: -3, terrific: 4, thrilled: 4, tragedy: -4,
  tragic: -3, trash: -2, triumph: 3, ugly: -2, unbelievable: 2,
  underrated: 1, unfair: -2, upset: -2, victory: 3, viral: 1,
  warning: -1, waste: -2, weird: -1, welcome: 1, win: 3, winner: 3,
  won: 3, wonderful: 4, worried: -2, worry: -2, worse: -2, worst: -3,
  wow: 2, wrong: -2,
};

// Simple negation handling: flips the polarity of the word immediately after
// a negation term (e.g. "not good" -> negative instead of positive).
const NEGATIONS = new Set(['not', "isn't", "wasn't", "aren't", "no", "never", "cant", "can't"]);

export function analyzeSentiment(text) {
  const tokens = text
    .toLowerCase()
    .replace(/[^a-z0-9'\s]/g, ' ')
    .split(/\s+/)
    .filter(Boolean);

  let score = 0;
  let matches = 0;
  let negateNext = false;

  for (const token of tokens) {
    if (NEGATIONS.has(token)) {
      negateNext = true;
      continue;
    }
    if (token in LEXICON) {
      let wordScore = LEXICON[token];
      if (negateNext) wordScore *= -1;
      score += wordScore;
      matches += 1;
      negateNext = false;
    }
  }

  let label = 'Neutral';
  if (score > 0) label = 'Positive';
  else if (score < 0) label = 'Negative';

  return { score, comparative: tokens.length ? score / tokens.length : 0, label, matches };
}
