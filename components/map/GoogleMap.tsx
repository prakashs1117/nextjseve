'use client';

import { GoogleMap, Marker, useJsApiLoader } from '@react-google-maps/api';

interface GoogleMapComponentProps {
  latitude: number;
  longitude: number;
  venue: string;
}

const containerStyle = {
  width: '100%',
  height: '256px',
  borderRadius: '12px',
};

export default function GoogleMapComponent({
  latitude,
  longitude,
  venue,
}: GoogleMapComponentProps) {
  const { isLoaded, loadError } = useJsApiLoader({
    id: 'google-map-script',
    googleMapsApiKey: process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY || '',
  });

  const center = {
    lat: latitude,
    lng: longitude,
  };

  if (loadError) {
    return (
      <div className="w-full h-64 rounded-xl bg-gray-200 dark:bg-gray-800 flex items-center justify-center">
        <div className="text-center">
          <span className="material-symbols-outlined text-red-500 text-5xl mb-2">
            error
          </span>
          <p className="text-gray-500 text-sm">Failed to load map</p>
        </div>
      </div>
    );
  }

  if (!isLoaded) {
    return (
      <div className="w-full h-64 rounded-xl bg-gray-200 dark:bg-gray-800 flex items-center justify-center">
        <div className="text-center">
          <span className="material-symbols-outlined text-gray-400 text-5xl mb-2 animate-pulse">
            map
          </span>
          <p className="text-gray-500 text-sm">Loading map...</p>
        </div>
      </div>
    );
  }

  return (
    <GoogleMap
      mapContainerStyle={containerStyle}
      center={center}
      zoom={15}
      options={{
        streetViewControl: false,
        mapTypeControl: false,
        fullscreenControl: false,
      }}
    >
      <Marker position={center} title={venue} />
    </GoogleMap>
  );
}
