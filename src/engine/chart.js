export const LANE_COUNT = 5;
export const LANE_COLORS = ['#20ed62', '#ff365d', '#ffd629', '#229dff', '#ff8a28'];

export function validateChart(input) {
  const errors = [];
  if (!input || typeof input !== 'object') return { valid: false, errors: ['Chart precisa ser um objeto.'] };
  if (typeof input.title !== 'string' || !input.title.trim()) errors.push('title é obrigatório.');
  if (!Number.isFinite(input.bpm) || input.bpm <= 0) errors.push('bpm precisa ser maior que zero.');
  if (!Number.isFinite(input.offset ?? 0)) errors.push('offset precisa ser numérico.');
  if (!Array.isArray(input.events)) errors.push('events precisa ser uma lista.');
  if (errors.length) return { valid: false, errors };
  let previousTime = -Infinity;
  input.events.forEach((event, index) => {
    const prefix = `events[${index}]`;
    if (!Number.isFinite(event.time) || event.time < 0) errors.push(`${prefix}.time inválido.`);
    else if (event.time < previousTime) errors.push(`${prefix}: eventos fora de ordem temporal.`);
    else previousTime = event.time;
    if (!Array.isArray(event.lanes) || event.lanes.length < 1 || event.lanes.length > LANE_COUNT) errors.push(`${prefix}.lanes deve conter de 1 a 5 pistas.`);
    else {
      if (new Set(event.lanes).size !== event.lanes.length) errors.push(`${prefix}: pista repetida no acorde.`);
      if (event.lanes.some(lane => !Number.isInteger(lane) || lane < 0 || lane >= LANE_COUNT)) errors.push(`${prefix}: pista deve estar entre 0 e 4.`);
    }
    if (!Number.isFinite(event.duration ?? 0) || (event.duration ?? 0) < 0) errors.push(`${prefix}.duration inválido.`);
    if (!['tap', 'hopo'].includes(event.type ?? 'tap')) errors.push(`${prefix}.type deve ser tap ou hopo.`);
  });
  return { valid: errors.length === 0, errors };
}

export function createChartIndex(chart) {
  const result = validateChart(chart);
  if (!result.valid) throw new Error(`Chart inválido: ${result.errors.join(' ')}`);
  const events = chart.events.map((event, id) => ({
    id, time: event.time + (chart.offset ?? 0), lanes: [...event.lanes].sort((a, b) => a - b),
    duration: event.duration ?? 0, type: event.type ?? 'tap', starPower: Boolean(event.starPower), state: 'pending'
  }));
  return { ...chart, events, duration: chart.duration ?? Math.max(0, ...events.map(e => e.time + e.duration)) };
}

export function lowerBoundByTime(events, time) {
  let low = 0, high = events.length;
  while (low < high) {
    const mid = (low + high) >>> 1;
    if (events[mid].time < time) low = mid + 1; else high = mid;
  }
  return low;
}