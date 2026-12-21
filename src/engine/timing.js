export const DEFAULT_WINDOWS = Object.freeze({ perfect: 0.045, good: 0.095, miss: 0.18, chordSpread: 0.075 });

export function classifyTiming(deltaSeconds, windows = DEFAULT_WINDOWS) {
  const delta = Math.abs(deltaSeconds);
  if (delta <= windows.perfect) return "perfect";
  if (delta <= windows.good) return "good";
  if (delta <= windows.miss) return "ok";
  return "miss";
}

/** Judges an entire chord as one event; no partial chord scoring. */
export function judgeEvent(event, input, windows = DEFAULT_WINDOWS) {
  if (!event || !Array.isArray(event.lanes) || !Array.isArray(input?.presses)) {
    return { status: "invalid", quality: "miss", delta: null, matchedLanes: [] };
  }
  const presses = input.presses.filter(p =>
    Number.isFinite(p.time) && Number.isInteger(p.lane) &&
    Math.abs(p.time - event.time) <= windows.miss
  );
  const matched = event.lanes.map(lane =>
    presses.filter(p => p.lane === lane)
      .sort((a, b) => Math.abs(a.time - event.time) - Math.abs(b.time - event.time))[0]
  );
  if (matched.some(p => !p)) return { status: "incomplete", quality: "miss", delta: null, matchedLanes: matched.filter(Boolean).map(p => p.lane) };
  const times = matched.map(p => p.time);
  const spread = Math.max(...times) - Math.min(...times);
  const meanTime = times.reduce((a, b) => a + b, 0) / times.length;
  const delta = meanTime - event.time;
  if (spread > windows.chordSpread) return { status: "spread", quality: "miss", delta, matchedLanes: [] };
  const quality = classifyTiming(delta, windows);
  return { status: quality === "miss" ? "late-or-early" : "hit", quality, delta, matchedLanes: [...event.lanes] };
}
