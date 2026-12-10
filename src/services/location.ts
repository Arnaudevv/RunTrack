export async function getRunName(latitude: number, longitude: number): Promise<string> {
  try {
    const url = `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${latitude}&lon=${longitude}&accept-language=ca`;
    const response = await fetch(url, {
      headers: { 'Accept-Language': 'ca' },
    });
    if (!response.ok) {
      return 'Sortida sense nom';
    }

    const data = await response.json() as {
      address?: {
        suburb?: string;
        neighbourhood?: string;
        city_district?: string;
        city?: string;
        town?: string;
        village?: string;
      };
    };
    const address = data.address;
    return address?.suburb
      || address?.neighbourhood
      || address?.city_district
      || address?.city
      || address?.town
      || address?.village
      || 'Sortida sense nom';
  } catch {
    return 'Sortida sense nom';
  }
}
