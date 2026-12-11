import { describe, expect, it } from 'vitest';
import { formatDistance, formatPace, formatTime } from './format';
import { getDistanceIncrease } from './geo';
import { getActiveSeconds, recoverRunFromCheckpoint } from './timer';
import type { RunPoint } from './models';

function point(lng: number, time: string, startsNewSegment = false): RunPoint {
  return {
    lat: 0,
    lng,
    time,
    accuracy: 5,
    startsNewSegment,
  };
}

describe('run data helpers', () => {
  it('excludes completed and current pauses from active time', () => {
    const startTime = '2026-12-11T00:00:00.000Z';
    const activeSeconds = getActiveSeconds({
      startTime,
      pausedSeconds: 60,
      pausedAt: '2026-12-11T00:08:00.000Z',
    }, Date.parse('2026-12-11T00:10:00.000Z'));

    expect(activeSeconds).toBe(420);
  });

  it('does not count time while the app was closed during an active run', () => {
    const now = Date.parse('2026-12-11T00:10:00.000Z');
    const run = {
      id: 'run-1',
      name: 'Test',
      startTime: '2026-12-11T00:00:00.000Z',
      endTime: null,
      pausedSeconds: 0,
      pausedAt: null,
      status: 'running' as const,
      distanceMeters: 0,
      weather: null,
      points: [],
      photos: [],
      notifiedKilometers: 0,
      nameResolved: false,
    };

    const recoveredRun = recoverRunFromCheckpoint(
      run,
      { runId: run.id, activeSeconds: 60 },
      now,
    );

    expect(getActiveSeconds(recoveredRun, now)).toBe(60);
  });

  it('formats time, distance, and pace consistently', () => {
    expect(formatTime(3661)).toBe('01:01:01');
    expect(formatDistance(1250)).toBe('1.25');
    expect(formatPace(1000, 301)).toBe('5:01');
    expect(formatPace(0, 301)).toBe('—');
  });

  it('does not count distance across a resumed route segment', () => {
    const previousPoint = point(0, '2026-12-11T00:00:00.000Z');
    const resumedPoint = point(1, '2026-12-11T00:05:00.000Z', true);

    expect(getDistanceIncrease(previousPoint, resumedPoint)).toBe(0);
  });

  it('counts valid movement within the accepted speed range', () => {
    const previousPoint = point(0, '2026-12-11T00:00:00.000Z');
    const nextPoint = point(0.001, '2026-12-11T00:00:10.000Z');

    expect(getDistanceIncrease(previousPoint, nextPoint)).toBeCloseTo(111, 0);
  });

  it('rejects GPS jumps and duplicate near-identical points', () => {
    const previousPoint = point(0, '2026-12-11T00:00:00.000Z');
    const impossibleJump = point(0.001, '2026-12-11T00:00:01.000Z');
    const duplicatePoint = point(0.000001, '2026-12-11T00:00:10.000Z');

    expect(getDistanceIncrease(previousPoint, impossibleJump)).toBeNull();
    expect(getDistanceIncrease(previousPoint, duplicatePoint)).toBeNull();
  });
});
