export function formatTime(seconds: number): string {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const secs = seconds % 60;
  return [hours, minutes, secs].map(value => String(value).padStart(2, '0')).join(':');
}

export function formatDistance(distanceMeters: number): string {
  return (distanceMeters / 1000).toFixed(2);
}

export function formatPace(distanceMeters: number, activeSeconds: number): string {
  if (distanceMeters <= 0) {
    return '—';
  }

  const secondsPerKilometer = activeSeconds / (distanceMeters / 1000);
  const minutes = Math.floor(secondsPerKilometer / 60);
  const seconds = Math.floor(secondsPerKilometer % 60);
  return `${minutes}:${String(seconds).padStart(2, '0')}`;
}
