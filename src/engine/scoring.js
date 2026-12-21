export const SCORE_PER_NOTE = 50;
export const COMBO_STEP = 10;
export const STAR_POWER_THRESHOLD = 50;

export function createScoreState() {
  return { score: 0, combo: 0, maxCombo: 0, multiplier: 1, hits: 0, misses: 0, totalNotes: 0, rock: 50, starPower: 0, starPowerActive: false, failed: false };
}

export function registerHit(state, event, { heldLanes = event.lanes } = {}) {
  if (state.failed || event.state !== 'pending') return state;
  const next = { ...state };
  const lanes = event.lanes.length;
  next.combo += 1;
  next.maxCombo = Math.max(next.maxCombo, next.combo);
  next.multiplier = Math.min(4, 1 + Math.floor(next.combo / COMBO_STEP));
  next.hits += lanes;
  next.totalNotes += lanes;
  next.score += SCORE_PER_NOTE * lanes * next.multiplier * (next.starPowerActive ? 2 : 1);
  next.rock = Math.min(100, next.rock + 2.5);
  if (event.starPower) next.starPower = Math.min(100, next.starPower + 12.5);
  event.state = 'hit';
  return next;
}

export function registerMiss(state, event) {
  if (state.failed || event.state !== 'pending') return state;
  const next = { ...state, combo: 0, multiplier: 1, misses: state.misses + event.lanes.length, totalNotes: state.totalNotes + event.lanes.length, rock: Math.max(0, state.rock - 8) };
  event.state = 'missed';
  if (next.rock <= 0) next.failed = true;
  return next;
}

export function activateStarPower(state) {
  if (state.starPowerActive || state.starPower < STAR_POWER_THRESHOLD || state.failed) return state;
  return { ...state, starPower: state.starPower - STAR_POWER_THRESHOLD, starPowerActive: true };
}

export function drainStarPower(state, deltaSeconds) {
  if (!state.starPowerActive) return state;
  const remaining = Math.max(0, state.starPower - deltaSeconds * 18);
  return { ...state, starPower: remaining, starPowerActive: remaining > 0 };
}

export function getAccuracy(state) {
  return state.totalNotes ? (state.hits / state.totalNotes) * 100 : 0;
}