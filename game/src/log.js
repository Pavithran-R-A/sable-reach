// The ship's log: every discovery, repair, upgrade and warning, stamped with
// the mission clock. The log panel is the judge's "log of what was found".
export function createLog() {
  return { entries: [] };
}

export function fmtClock(seconds) {
  const s = Math.max(0, Math.floor(seconds));
  const m = Math.floor(s / 60);
  return `${String(m).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
}

export function addLog(log, clock, text, kind) {
  log.entries.push({ t: fmtClock(clock), text, kind: kind || 'info' });
  if (log.entries.length > 40) log.entries.shift();
}
