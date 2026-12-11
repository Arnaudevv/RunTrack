import type { RunPoint } from './models';

export function haversineMeters(
  latitudeA: number,
  longitudeA: number,
  latitudeB: number,
  longitudeB: number,
): number {
  const earthRadiusMeters = 6371000;
  const radiansA = latitudeA * Math.PI / 180;
  const radiansB = latitudeB * Math.PI / 180;
  const latitudeDifference = (latitudeB - latitudeA) * Math.PI / 180;
  const longitudeDifference = (longitudeB - longitudeA) * Math.PI / 180;

  const haversine =
    Math.sin(latitudeDifference / 2) * Math.sin(latitudeDifference / 2) +
    Math.cos(radiansA) * Math.cos(radiansB) *
    Math.sin(longitudeDifference / 2) * Math.sin(longitudeDifference / 2);

  return earthRadiusMeters * 2 * Math.atan2(
    Math.sqrt(haversine),
    Math.sqrt(1 - haversine),
  );
}

export function getDistanceIncrease(
  previousPoint: RunPoint | undefined,
  nextPoint: RunPoint,
): number | null {
  if (!previousPoint || nextPoint.startsNewSegment) {
    return 0;
  }

  const distanceMeters = haversineMeters(
    previousPoint.lat,
    previousPoint.lng,
    nextPoint.lat,
    nextPoint.lng,
  );
  const elapsedSeconds = Math.max(
    1,
    (new Date(nextPoint.time).getTime() - new Date(previousPoint.time).getTime()) / 1000,
  );

  if (distanceMeters / elapsedSeconds > 15 || distanceMeters < 0.5) {
    return null;
  }

  return distanceMeters;
}
