export interface RunPoint {
  lat: number;
  lng: number;
  time: string;
  accuracy: number;
  startsNewSegment?: boolean;
}

export interface RunPhoto {
  path: string;
  lat: number;
  lng: number;
  time: string;
}

export interface Weather {
  temperature: number;
  windSpeed: number;
  weatherCode: number;
}

export interface Run {
  id: string;
  name: string;
  startTime: string;
  endTime: string | null;
  pausedSeconds: number;
  pausedAt: string | null;
  status: 'running' | 'paused' | 'finished';
  distanceMeters: number;
  weather: Weather | null;
  weatherResolved?: boolean;
  points: RunPoint[];
  photos: RunPhoto[];
  notifiedKilometers: number;
  nameResolved: boolean;
}
