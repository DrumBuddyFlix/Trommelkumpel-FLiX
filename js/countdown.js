/**
 * countdown.js – Übezeit-Timer (reine Logik, kein DOM).
 *
 * Zählt eine eingestellte Zeit rückwärts. Die Restzeit wird aus einem festen Endzeitpunkt
 * berechnet, damit der Timer auch nach Pausen im Hintergrund-Tab genau bleibt.
 */

export class Countdown {
  #totalMs = 0;
  #remainingMs = 0;
  #endAt = null;          // Zeitpunkt (performance.now) des Endes, solange der Timer läuft
  #timer = null;
  #listeners = new Set();

  /** Bei jeder Änderung aufgerufen: fn({ remainingMs, totalMs, running, done }) */
  subscribe(fn) {
    this.#listeners.add(fn);
    fn(this.state);
    return () => this.#listeners.delete(fn);
  }

  get state() {
    return {
      remainingMs: this.remainingMs,
      totalMs: this.#totalMs,
      running: this.running,
      done: this.#totalMs > 0 && this.remainingMs === 0,
    };
  }

  get running() { return this.#endAt !== null; }

  get remainingMs() {
    if (!this.running) return this.#remainingMs;
    return Math.max(0, this.#endAt - performance.now());
  }

  set(minutes) {
    this.pause();
    this.#totalMs = Math.round(minutes * 60_000);
    this.#remainingMs = this.#totalMs;
    this.#emit();
  }

  start() {
    if (this.running || this.#remainingMs <= 0) return;
    this.#endAt = performance.now() + this.#remainingMs;
    this.#timer = setInterval(() => this.#tick(), 200);
    this.#emit();
  }

  pause() {
    if (!this.running) return;
    this.#remainingMs = this.remainingMs;
    this.#stopTimer();
    this.#emit();
  }

  toggle() { this.running ? this.pause() : this.start(); }

  /** Zeit zurückgeben (z. B. Sekunden, die nicht geübt wurden); nur im angehaltenen Zustand. */
  giveBack(ms) {
    if (this.running || ms <= 0) return;
    this.#remainingMs = Math.min(this.#totalMs, this.#remainingMs + ms);
    this.#emit();
  }

  /** Zurück auf die eingestellte Zeit (wie der Reset-Knopf einer Stoppuhr). */
  reset() {
    this.#stopTimer();
    this.#remainingMs = this.#totalMs;
    this.#emit();
  }

  #tick() {
    if (this.remainingMs <= 0) {
      this.#remainingMs = 0;
      this.#stopTimer();
    }
    this.#emit();
  }

  #stopTimer() {
    clearInterval(this.#timer);
    this.#timer = null;
    this.#endAt = null;
  }

  #emit() {
    const s = this.state;
    this.#listeners.forEach((fn) => fn(s));
  }
}

/** 754000 → "12:34" */
export function formatTime(ms) {
  const total = Math.ceil(ms / 1000);
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}
