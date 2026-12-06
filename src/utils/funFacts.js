import { DAY, HOUR, MINUTE, SECOND } from './dateUtils.js';

/*
 * Playful "did you know?" facts about how much time has passed since a memory.
 * Everyday rates are friendly averages, so every fact says "about".
 */
const HEARTBEATS_PER_MINUTE = 72;
const BREATHS_PER_MINUTE = 15;
const BLINKS_PER_DAY = 14_400; // ~15 a minute across ~16 waking hours
const LAUGHS_PER_DAY = 17;
const DREAMS_PER_NIGHT = 5;
const SONG_MINUTES = 3.5;
const LUNAR_MONTH_DAYS = 29.53;
const EARTH_ORBIT_KM_PER_SECOND = 29.78;
const MOON_DISTANCE_KM = 384_400;
const SEASON_DAYS = 365.25 / 4;

/** "42.1 million", "3,284", "1.2 billion" */
export function friendlyNumber(value) {
  const n = Math.max(0, Math.floor(value));
  if (n >= 1e9) return `${trim(n / 1e9)} billion`;
  if (n >= 1e6) return `${trim(n / 1e6)} million`;
  return n.toLocaleString('en-US');
}

const trim = (value) => (value >= 100 ? Math.round(value).toString() : value.toFixed(1).replace(/\.0$/, ''));

const plural = (count, one, many) => (count === 1 ? one : many);

/**
 * Facts for `elapsedMs` of shared time. Each fact has a stable `id`, an emoji
 * and its text. Facts that would read oddly for very short spans are skipped.
 */
export function buildFunFacts(elapsedMs) {
  const ms = Math.max(0, elapsedMs);
  const minutes = ms / MINUTE;
  const days = ms / DAY;
  const wholeDays = Math.floor(days);
  const facts = [];
  const add = (id, emoji, text) => facts.push({ id, emoji, text });

  add('heartbeats', '💓', `Each of your hearts has beaten about ${friendlyNumber(minutes * HEARTBEATS_PER_MINUTE)} times since then.`);
  add('breaths', '🌬️', `You’ve each taken about ${friendlyNumber(minutes * BREATHS_PER_MINUTE)} breaths along the way.`);
  add('seconds', '⏱️', `That’s ${friendlyNumber(ms / SECOND)} seconds — and every single one of them counts.`);
  add('hours', '🕰️', `About ${friendlyNumber(ms / HOUR)} hours have ticked by since our story began.`);
  add('earth', '🌍', `Earth has carried us about ${friendlyNumber((ms / SECOND) * EARTH_ORBIT_KM_PER_SECOND)} km around the Sun.`);
  add('songs', '🎶', `That’s enough time to play our favourite song about ${friendlyNumber(minutes / SONG_MINUTES)} times on repeat.`);
  add('blinks', '✨', `You’ve blinked about ${friendlyNumber(days * BLINKS_PER_DAY)} times — and still never missed a moment.`);

  if (wholeDays >= 1) {
    add('sunrises', '🌅', `The sun has risen ${friendlyNumber(wholeDays)} ${plural(wholeDays, 'time', 'times')} on our story.`);
    add('laughs', '😄', `If we laugh ~${LAUGHS_PER_DAY} times a day, that’s about ${friendlyNumber(days * LAUGHS_PER_DAY)} laughs.`);
    add('dreams', '💭', `About ${friendlyNumber(wholeDays * DREAMS_PER_NIGHT)} dreams have drifted by — hopefully a few about us.`);
    const moonTrips = ((ms / SECOND) * EARTH_ORBIT_KM_PER_SECOND) / MOON_DISTANCE_KM;
    add('moon-trips', '🚀', `That orbit distance could take us to the Moon and back about ${friendlyNumber(moonTrips / 2)} times.`);
  }
  if (wholeDays >= 7) {
    const weekends = Math.floor(wholeDays / 7);
    add('weekends', '🧺', `${friendlyNumber(weekends)} ${plural(weekends, 'weekend has', 'weekends have')} come and gone since then.`);
  }
  if (days >= LUNAR_MONTH_DAYS) {
    const moons = Math.floor(days / LUNAR_MONTH_DAYS);
    add('full-moons', '🌕', `${friendlyNumber(moons)} full ${plural(moons, 'moon has', 'moons have')} glowed over us.`);
  }
  if (days >= SEASON_DAYS) {
    const seasons = Math.floor(days / SEASON_DAYS);
    add('seasons', '🍂', `We’ve watched ${friendlyNumber(seasons)} ${plural(seasons, 'season', 'seasons')} change together.`);
  }
  return facts;
}

/** A shuffled copy (Fisher–Yates). `random` is injectable for tests. */
export function shuffle(list, random = Math.random) {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}
