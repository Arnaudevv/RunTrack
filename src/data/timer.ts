export function getElapsedSeconds(startIso: string, nowMs: number): number {
  return Math.max(0, Math.floor((nowMs - new Date(startIso).getTime()) / 1000));
}

export function getPausedSeconds(run: RunLike, nowMs: number): number {
  const pausedSeconds = run.pausedSeconds;
  if (!run.pausedAt) {
    return pausedSeconds;
  }

  const currentPauseSeconds = Math.max(
    0,
    Math.floor((nowMs - new Date(run.pausedAt).getTime()) / 1000),
  );
  return pausedSeconds + currentPauseSeconds;
}

export function getActiveSeconds(run: RunLike, nowMs: number): number {
  const elapsed = getElapsedSeconds(run.startTime, nowMs);
  return Math.max(0, elapsed - getPausedSeconds(run, nowMs));
}

interface RunLike {
  startTime: string;
  pausedSeconds: number;
  pausedAt: string | null;
}
