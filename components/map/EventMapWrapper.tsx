'use client';

import dynamic from 'next/dynamic';

// Check if Google Maps API key is available
const hasGoogleMapsKey = !!process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;

// Dynamically import the appropriate map component
const GoogleMapComponent = hasGoogleMapsKey
  ? dynamic(() => import('./GoogleMap'), {
      ssr: false,
      loading: () => (
        <div className="w-full h-64 rounded-xl bg-gray-200 dark:bg-gray-800 flex items-center justify-center">
          <div className="text-center">
            <span className="material-symbols-outlined text-gray-400 text-5xl mb-2 animate-pulse">
              map
            </span>
            <p className="text-gray-500 text-sm">Loading Google Maps...</p>
          </div>
        </div>
      ),
    })
  : null;

const LeafletMap = !hasGoogleMapsKey
  ? dynamic(() => import('./EventMap'), {
      ssr: false,
      loading: () => (
        <div className="w-full h-64 rounded-xl bg-gray-200 dark:bg-gray-800 flex items-center justify-center">
          <div className="text-center">
            <span className="material-symbols-outlined text-gray-400 text-5xl mb-2 animate-pulse">
              map
            </span>
            <p className="text-gray-500 text-sm">Loading map...</p>
          </div>
        </div>
      ),
    })
  : null;

interface EventMapWrapperProps {
  latitude: number;
  longitude: number;
  venue: string;
}

export default function EventMapWrapper({ latitude, longitude, venue }: EventMapWrapperProps) {
  // Use Google Maps if API key is available, otherwise use Leaflet
  if (hasGoogleMapsKey && GoogleMapComponent) {
    return <GoogleMapComponent latitude={latitude} longitude={longitude} venue={venue} />;
  }

  if (LeafletMap) {
    return <LeafletMap latitude={latitude} longitude={longitude} venue={venue} />;
  }

  // Fallback
  return (
    <div className="w-full h-64 rounded-xl bg-gray-200 dark:bg-gray-800 flex items-center justify-center">
      <div className="text-center">
        <span className="material-symbols-outlined text-gray-400 text-5xl mb-2">
          map
        </span>
        <p className="text-gray-500 text-sm">Map not available</p>
      </div>
    </div>
  );
}
