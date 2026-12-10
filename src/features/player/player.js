import {
  timelineFor,
  LEAD_IN,
  PLAYBACK_SPEEDS,
} from '../../domain/timeline.js';

/** Playback owns timing and state; views only observe it and send commands. */
export class Player extends EventTarget {
  constructor(
    audio,
    {
      requestFrame = (callback) => requestAnimationFrame(callback),
      cancelFrame = (id) => cancelAnimationFrame(id),
    } = {},
  ) {
    super();
    this.audio = audio;
    this.requestFrame = requestFrame;
    this.cancelFrame = cancelFrame;
    this.speed = 1;
    this.guide = true;
    this.operation = 0;
    this.frameId = 0;
    this.events = [];
    this.total = 0;
    this.noteCount = 0;
    this.elapsed = -LEAD_IN;
    this.hasStarted = false;
    this.played = new Set();
    this.running = false;
    this.starting = false;
  }

  notify(type = 'change', detail) {
    this.dispatchEvent(new CustomEvent(type, { detail }));
  }

  select(song) {
    this.song = song;
    this.reset();
  }

  reset() {
    this.pause();
    this.elapsed = -LEAD_IN;
    this.hasStarted = false;
    this.played.clear();
    Object.assign(
      this,
      timelineFor(this.song.notes, this.song.bpm, this.speed),
    );
    this.noteCount = this.events.filter((event) => event.key).length;
    this.prepared = false;
    this.status = this.song.notes.length ? 'ready' : 'planned';
    this.notify('reset');
    this.notify();
  }

  setSpeed(speed) {
    if (!PLAYBACK_SPEEDS.includes(speed))
      throw new RangeError('Velocidade inválida.');
    this.speed = speed;
    this.reset();
  }

  toggleGuide() {
    this.guide = !this.guide;
    this.audio.muted = !this.guide;
    this.notify('guidechange');
    this.notify();
  }

  pause() {
    this.operation++;
    this.starting = false;
    this.running = false;
    this.cancelFrame(this.frameId);
    this.audio.pause();
    if (this.hasStarted) this.status = 'paused';
    this.notify();
  }

  async toggle() {
    if (!this.song.notes.length || this.starting) return;
    if (this.running) return this.pause();
    if (this.elapsed >= this.total) this.reset();
    const operation = ++this.operation;
    this.starting = true;
    this.notify();
    try {
      if (!this.prepared) {
        this.audio.load(this.events, this.total, LEAD_IN);
        this.audio.muted = !this.guide;
        this.prepared = true;
      }
      // Native play stays in the user gesture; audio is the animation clock.
      await this.audio.play();
      if (operation !== this.operation) return;
      this.starting = false;
      this.running = true;
      this.hasStarted = true;
      this.status = 'playing';
      this.notify();
      this.frameId = this.requestFrame(() => this.tick());
    } catch (error) {
      if (operation !== this.operation) return;
      this.starting = false;
      this.notify();
      if (error.name !== 'AbortError') this.notify('error', error);
    }
  }

  tick() {
    if (!this.running) return;
    this.elapsed = this.audio.time - LEAD_IN;
    for (const event of this.events) {
      if (!event.key || event.at > this.elapsed || this.played.has(event.index))
        continue;
      this.played.add(event.index);
      if (this.elapsed - event.at < 0.2) this.notify('strike', event.key);
    }
    this.notify('frame');
    if (this.elapsed >= this.total + 0.7) return this.finish();
    this.frameId = this.requestFrame(() => this.tick());
  }

  finish() {
    this.pause();
    this.elapsed = this.total;
    for (const event of this.events)
      if (event.key) this.played.add(event.index);
    this.status = 'finished';
    this.notify('frame');
    this.notify();
  }

  dispose() {
    this.pause();
    this.audio.dispose();
  }
}
