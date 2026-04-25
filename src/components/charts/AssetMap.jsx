import React, { useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// Fix for default Leaflet marker icon in React
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

// Custom pulsing dot for live assets
const liveIcon = L.divIcon({
  className: 'custom-div-icon',
  html: `
    <div class="relative flex h-5 w-5 items-center justify-center">
      <span class="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
      <span class="relative inline-flex rounded-full h-3 w-3 bg-blue-500 border-2 border-white shadow-[0_0_10px_rgba(59,130,246,0.8)]"></span>
    </div>
  `,
  iconSize: [20, 20],
  iconAnchor: [10, 10]
});

// Component to recenter map when lat/lng changes
const ChangeView = ({ center }) => {
  const map = useMap();
  useEffect(() => {
    map.setView(center);
  }, [center, map]);
  return null;
};

const AssetMap = ({ lat, lng, assetName }) => {
  const position = [lat, lng];
  const API_KEY = import.meta.env.VITE_GEOAPIFY_API_KEY;
  // Geoapify Light map style URL
  const mapStyleUrl = `https://maps.geoapify.com/v1/tile/osm-bright/{z}/{x}/{y}.png?apiKey=${API_KEY}`;

  return (
    <div className="w-full h-full min-h-[300px] rounded-2xl overflow-hidden relative z-0">
      <MapContainer 
        center={position} 
        zoom={14} 
        scrollWheelZoom={false} 
        className="w-full h-full min-h-[300px]"
        style={{ zIndex: 1 }}
      >
        <ChangeView center={position} />
        <TileLayer
          attribution='&copy; <a href="https://www.geoapify.com/">Geoapify</a> | &copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url={mapStyleUrl}
        />
        <Marker position={position} icon={liveIcon}>
          <Popup className="backdrop-blur-md bg-slate-900/80 text-white border border-white/10 rounded-xl p-2">
            <strong className="text-blue-400">{assetName}</strong><br/>
            Live Location
          </Popup>
        </Marker>
      </MapContainer>
      
      {/* Overlay gradient to blend map with UI */}
      <div className="absolute inset-0 bg-gradient-to-t from-[#060e20] via-transparent to-transparent pointer-events-none z-[10]"></div>
    </div>
  );
};

export default AssetMap;
