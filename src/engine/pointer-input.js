/** Multi-pointer lane input. The host decides how timestamps are judged. */
export class PointerLaneInput {
  constructor(element, { onDown = () => {}, onUp = () => {}, laneCount = 5 } = {}) {
    this.element = element;
    this.onDown = onDown;
    this.onUp = onUp;
    this.laneCount = laneCount;
    this.pointers = new Map();
    this._down = event => this._handleDown(event);
    this._up = event => this._handleUp(event);
    this._cancel = event => this._handleUp(event, true);
    element.addEventListener("pointerdown", this._down, { passive: false });
    element.addEventListener("pointerup", this._up, { passive: false });
    element.addEventListener("pointercancel", this._cancel, { passive: false });
    element.addEventListener("lostpointercapture", this._cancel, { passive: false });
  }
  _laneFromTarget(target) {
    const button = target.closest?.("[data-lane]");
    if (!button || !this.element.contains(button)) return null;
    const lane = Number(button.dataset.lane);
    return Number.isInteger(lane) && lane >= 0 && lane < this.laneCount ? lane : null;
  }
  _handleDown(event) {
    const lane = this._laneFromTarget(event.target);
    if (lane === null) return;
    event.preventDefault();
    const record = { lane, pointerId: event.pointerId, time: performance.now() / 1000 };
    this.pointers.set(event.pointerId, record);
    try { event.target.setPointerCapture(event.pointerId); } catch {}
    this.onDown({ ...record, originalEvent: event });
  }
  _handleUp(event, cancelled = false) {
    const record = this.pointers.get(event.pointerId);
    if (!record) return;
    event.preventDefault();
    this.pointers.delete(event.pointerId);
    this.onUp({ ...record, time: performance.now() / 1000, cancelled, originalEvent: event });
  }
  get heldLanes() { return new Set([...this.pointers.values()].map(p => p.lane)); }
  dispose() {
    this.element.removeEventListener("pointerdown", this._down);
    this.element.removeEventListener("pointerup", this._up);
    this.element.removeEventListener("pointercancel", this._cancel);
    this.element.removeEventListener("lostpointercapture", this._cancel);
    this.pointers.clear();
  }
}
