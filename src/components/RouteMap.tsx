import { useEffect, useRef } from 'react';
import type { ReactElement } from 'react';
import * as L from 'leaflet';
import type { RunPhoto, RunPoint } from '../data/models';
import './RouteMap.css';

interface RouteMapProps {
  points: RunPoint[];
  photos?: RunPhoto[];
}

function RouteMap({ points, photos = [] }: RouteMapProps): ReactElement {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);

  useEffect(() => {
    if (!containerRef.current || mapRef.current) {
      return;
    }

    mapRef.current = L.map(containerRef.current).setView([41.3851, 2.1734], 13);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap',
    }).addTo(mapRef.current);
  }, []);

  useEffect(() => {
    if (!mapRef.current) {
      return;
    }

    mapRef.current.eachLayer(layer => {
      if (!(layer instanceof L.TileLayer)) {
        mapRef.current?.removeLayer(layer);
      }
    });

    if (points.length === 0) {
      return;
    }

    const coordinates = points.map(point => [point.lat, point.lng] as [number, number]);
    L.polyline(coordinates, {
      color: '#e06418',
      weight: 4,
    }).addTo(mapRef.current);
    photos.forEach(photo => {
      if (photo.lat === 0 && photo.lng === 0) {
        return;
      }
      L.circleMarker([photo.lat, photo.lng], {
        radius: 7,
        color: '#ffffff',
        fillColor: '#e06418',
        fillOpacity: 1,
        weight: 2,
      }).addTo(mapRef.current as L.Map);
    });
    mapRef.current.fitBounds(coordinates, { maxZoom: 16 });
  }, [points, photos]);

  return <div className="route-map" ref={containerRef} />;
}

export default RouteMap;
