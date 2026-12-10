import type { Weather } from '../data/models';

export async function getWeather(latitude: number, longitude: number): Promise<Weather | null> {
  try {
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,weather_code,wind_speed_10m`;
    const response = await fetch(url);
    if (!response.ok) {
      return null;
    }

    const data = await response.json() as {
      current?: {
        temperature_2m?: number;
        weather_code?: number;
        wind_speed_10m?: number;
      };
    };
    if (!data.current) {
      return null;
    }

    return {
      temperature: data.current.temperature_2m ?? 0,
      windSpeed: data.current.wind_speed_10m ?? 0,
      weatherCode: data.current.weather_code ?? 0,
    };
  } catch {
    return null;
  }
}
