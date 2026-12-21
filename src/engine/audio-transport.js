export class AudioTransport {
  constructor(audioElement) {
    if (!(audioElement instanceof HTMLMediaElement)) throw new TypeError("AudioTransport precisa de um elemento de áudio.");
    this.audio = audioElement;
    this.offsetSeconds = 0;
    this._listeners = new Set();
    this._onEnded = () => this._emit("ended");
    this._onPlay = () => this._emit("play");
    this._onPause = () => this._emit("pause");
    this.audio.addEventListener("ended", this._onEnded);
    this.audio.addEventListener("play", this._onPlay);
    this.audio.addEventListener("pause", this._onPause);
  }
  get songTime() { return Math.max(0, this.audio.currentTime + this.offsetSeconds); }
  get duration() { return Number.isFinite(this.audio.duration) ? this.audio.duration : 0; }
  get playing() { return !this.audio.paused && !this.audio.ended; }
  get playbackRate() { return this.audio.playbackRate; }
  set playbackRate(value) {
    if (!Number.isFinite(value) || value < 0.5 || value > 2.5) throw new RangeError("Velocidade deve ficar entre 0.5x e 2.5x.");
    this.audio.playbackRate = value;
  }
  async load(file) {
    if (!(file instanceof Blob)) throw new TypeError("Arquivo de áudio inválido.");
    this.audio.pause();
    const url = URL.createObjectURL(file);
    const old = this.audio.dataset.objectUrl;
    this.audio.src = url;
    this.audio.dataset.objectUrl = url;
    if (old) URL.revokeObjectURL(old);
    await new Promise((resolve, reject) => {
      const ok = () => { cleanup(); resolve(); };
      const fail = () => { cleanup(); reject(new Error("Não foi possível decodificar este áudio.")); };
      const cleanup = () => { this.audio.removeEventListener("loadedmetadata", ok); this.audio.removeEventListener("error", fail); };
      this.audio.addEventListener("loadedmetadata", ok, { once: true });
      this.audio.addEventListener("error", fail, { once: true });
      this.audio.load();
    });
    return { duration: this.duration, name: file.name || "Áudio local" };
  }
  async play() { await this.audio.play(); }
  pause() { this.audio.pause(); }
  seek(seconds) {
    if (!Number.isFinite(seconds)) throw new TypeError("Posição inválida.");
    this.audio.currentTime = Math.max(0, Math.min(this.duration || seconds, seconds - this.offsetSeconds));
  }
  setOffset(seconds) {
    if (!Number.isFinite(seconds)) throw new TypeError("Offset inválido.");
    this.offsetSeconds = seconds;
  }
  onChange(callback) { this._listeners.add(callback); return () => this._listeners.delete(callback); }
  _emit(type) { for (const callback of this._listeners) callback({ type, songTime: this.songTime }); }
  dispose() {
    this.pause();
    this.audio.removeEventListener("ended", this._onEnded);
    this.audio.removeEventListener("play", this._onPlay);
    this.audio.removeEventListener("pause", this._onPause);
    const url = this.audio.dataset.objectUrl;
    if (url) URL.revokeObjectURL(url);
    this._listeners.clear();
  }
}
