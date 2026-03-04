'use client';

import { useEffect } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

interface EventMapProps {
  latitude: number;
  longitude: number;
  venue: string;
}

export default function EventMap({ latitude, longitude, venue }: EventMapProps) {
  useEffect(() => {
    // Fix Leaflet default marker icon issue with Next.js
    delete (L.Icon.Default.prototype as any)._getIconUrl;
    L.Icon.Default.mergeOptions({
      iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
      iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
      shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
    });

    // Initialize map
    const map = L.map('event-map').setView([latitude, longitude], 15);

    // Add tile layer
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
      maxZoom: 19,
    }).addTo(map);

    // Add marker
    const marker = L.marker([latitude, longitude]).addTo(map);
    marker.bindPopup(`<strong>${venue}</strong>`).openPopup();

    // Cleanup
    return () => {
      map.remove();
    };
  }, [latitude, longitude, venue]);

  return (
    <div
      id="event-map"
      className="w-full h-64 rounded-xl"
      style={{ zIndex: 0 }}
    />
  );
}
