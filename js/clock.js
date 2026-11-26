// The only requestAnimationFrame owner. Playback speed maps wall time to physical time.
export function createClock({ now, request, cancel, onUpdate }) {
  let frame = null, elapsed = 0, anchor = 0, anchorTime = 0;
  let duration = 0, start = 0, speed = 1, phase = 'idle';
  function stopFrame() { if (frame !== null) cancel(frame); frame = null; }
  function emit() { onUpdate(elapsed, phase); }
  function rebase(timestamp) { anchor = elapsed; anchorTime = timestamp; }
  function advance(timestamp) {
    elapsed = Math.min(duration, Math.max(start, anchor + (timestamp - anchorTime) * speed / 1000));
    if (elapsed >= duration) phase = 'completed';
  }
  function tick(timestamp) {
    frame = null;
    if (phase !== 'running') return;
    advance(timestamp); emit();
    if (phase === 'running' && frame === null) frame = request(tick);
  }
  function seek(seconds) {
    if (!Number.isFinite(seconds)) return;
    stopFrame();
    elapsed = Math.max(start, Math.min(seconds, duration));
    phase = elapsed === duration ? 'completed' : 'paused';
    emit();
  }
  return {
    get phase() { return phase; },
    get time() { return elapsed; },
    reset(seconds, from = 0) { stopFrame(); duration = seconds; start = from; elapsed = start; phase = 'idle'; emit(); },
    seek,
    setSpeed(multiplier) {
      if (!Number.isFinite(multiplier) || multiplier <= 0) return;
      const timestamp = now();
      if (phase === 'running') advance(timestamp);
      speed = multiplier;
      rebase(timestamp);
      if (phase === 'completed') stopFrame();
      emit();
    },
    run() {
      if (phase === 'running' || phase === 'completed') return;
      if (duration === start) { phase = 'completed'; emit(); return; }
      phase = 'running'; rebase(now());
      emit();
      if (phase === 'running' && frame === null) frame = request(tick);
    },
    pause() {
      if (phase !== 'running') return;
      stopFrame(); advance(now());
      if (phase !== 'completed') phase = 'paused';
      emit();
    },
    step(seconds = 0.1) {
      if (phase === 'running' || (phase === 'completed' && seconds >= 0)) return;
      seek(elapsed + seconds);
    },
    dispose() { stopFrame(); phase = 'idle'; }
  };
}

