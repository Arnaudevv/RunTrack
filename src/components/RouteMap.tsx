import { useEffect, useRef } from 'react';
import type { ReactElement } from 'react';
import * as L from 'leaflet';
import type { RunPhoto, RunPoint } from '../data/models';
import './RouteMap.css';

interface RouteMapProps {
  points: RunPoint[];
  photos?: RunPhoto[];
  live?: boolean;
}

function RouteMap({ points, photos = [], live = false }: RouteMapProps): ReactElement {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);

  useEffect(() => {
    if (!containerRef.current || mapRef.current) {
      return;
    }

    const map = L.map(containerRef.current).setView([41.3851, 2.1734], 13);
    mapRef.current = map;
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
    }).addTo(mapRef.current);
    window.setTimeout(() => map.invalidateSize(false), 0);
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) {
      return;
    }

    map.invalidateSize(false);
    let routeLine: L.Polyline | undefined;
    map.eachLayer(layer => {
      if (layer instanceof L.CircleMarker) {
        map.removeLayer(layer);
      } else if (layer instanceof L.Polyline) {
        routeLine = layer;
      }
    });

    const coordinates = points.map(point => [point.lat, point.lng] as [number, number]);
    if (coordinates.length > 0) {
      if (routeLine) {
        routeLine.setLatLngs(coordinates);
      } else {
        routeLine = L.polyline(coordinates, {
          color: '#e06418',
          weight: 4,
        }).addTo(map);
      }
    }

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
      }).addTo(map);
    });

    if (coordinates.length > 0) {
      const lastCoordinate = coordinates[coordinates.length - 1];
      if (live) {
        const latestPoint = L.latLng(lastCoordinate[0], lastCoordinate[1]);
        if (!map.getBounds().contains(latestPoint)) {
          map.panTo(latestPoint, { animate: false });
        }
      } else {
        map.fitBounds(coordinates, { maxZoom: 16 });
      }
    }
  }, [points, photos, live]);

  return <div className={`route-map${live ? ' is-live' : ''}`} ref={containerRef} />;
}

export default RouteMap;
