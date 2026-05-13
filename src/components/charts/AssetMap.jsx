import React, { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { useGoogleMaps } from '../GoogleMapsProvider';

// Fix Leaflet default marker icon issue with bundlers
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

// Custom icon builders
const createDotIcon = (color, borderColor, size = 24) =>
  L.divIcon({
    className: 'custom-map-marker',
    html: `
      <div style="
        width: ${size}px; height: ${size}px;
        background: ${color};
        border: 3px solid ${borderColor};
        border-radius: 50%;
        box-shadow: 0 0 12px ${color}80, 0 2px 8px rgba(0,0,0,0.3);
      "></div>
    `,
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
    popupAnchor: [0, -(size / 2 + 2)],
  });

const AssetMap = ({ lat, lng, assetName, source, destination }) => {
  const mapContainerRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const routeLayerRef = useRef(null);
  const markersLayerRef = useRef(null);
  const { apiKey, routingKey, isLoaded, loadError } = useGoogleMaps();

  // Draw the route between source and destination
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map || !routingKey) return;
    if (!source?.lat || !source?.lng || !destination?.lat || !destination?.lng) return;

    // Clean up previous route
    if (routeLayerRef.current) {
      map.removeLayer(routeLayerRef.current);
      routeLayerRef.current = null;
    }
    if (markersLayerRef.current) {
      markersLayerRef.current.forEach((m) => map.removeLayer(m));
      markersLayerRef.current = null;
    }

    const fetchRoute = async () => {
      try {
        const url = `https://api.geoapify.com/v1/routing?waypoints=${source.lat},${source.lng}|${destination.lat},${destination.lng}&mode=drive&apiKey=${routingKey}`;
        const res = await fetch(url);
        const data = await res.json();

        if (data.features && data.features.length > 0) {
          const coords = data.features[0].geometry.coordinates;

          // Geoapify returns [lng, lat], Leaflet needs [lat, lng]
          let latLngs = [];
          if (data.features[0].geometry.type === 'MultiLineString') {
            coords.forEach((segment) => {
              segment.forEach(([ln, la]) => latLngs.push([la, ln]));
            });
          } else {
            coords.forEach(([ln, la]) => latLngs.push([la, ln]));
          }

          // Draw the route polyline
          const routeLine = L.polyline(latLngs, {
            color: '#3B82F6',
            weight: 4,
            opacity: 0.8,
            dashArray: '8 6',
            lineCap: 'round',
            lineJoin: 'round',
          }).addTo(map);

          // Add a glowing effect line underneath
          const glowLine = L.polyline(latLngs, {
            color: '#3B82F6',
            weight: 10,
            opacity: 0.15,
            lineCap: 'round',
            lineJoin: 'round',
          }).addTo(map);

          routeLayerRef.current = L.layerGroup([routeLine, glowLine]).addTo(map);

          // Source marker (green)
          const srcMarker = L.marker([source.lat, source.lng], {
            icon: createDotIcon('#22C55E', '#166534', 18),
          }).addTo(map);
          srcMarker.bindPopup(`<b style="color:#22C55E">Origin:</b> ${source.name || source.address || 'Source'}`);

          // Destination marker (red)
          const dstMarker = L.marker([destination.lat, destination.lng], {
            icon: createDotIcon('#EF4444', '#991B1B', 18),
          }).addTo(map);
          dstMarker.bindPopup(`<b style="color:#EF4444">Destination:</b> ${destination.name || destination.address || 'Destination'}`);

          markersLayerRef.current = [srcMarker, dstMarker];

          // Fit map to show the entire route
          const bounds = routeLine.getBounds().pad(0.15);
          map.fitBounds(bounds);
        }
      } catch (err) {
        console.error('Geoapify routing error:', err);
      }
    };

    fetchRoute();
  }, [source, destination, routingKey, mapInstanceRef.current]);

  // Initialize map and asset marker
  useEffect(() => {
    if (!isLoaded || !mapContainerRef.current || !apiKey) return;

    // If map already exists, just update center
    if (mapInstanceRef.current) {
      // Only re-center if no route is displayed
      if (!source?.lat || !destination?.lat) {
        mapInstanceRef.current.setView([lat, lng], 14);
      }
      // Remove old asset markers and add new one
      mapInstanceRef.current.eachLayer((layer) => {
        if (layer instanceof L.Marker && !markersLayerRef.current?.includes(layer)) {
          mapInstanceRef.current.removeLayer(layer);
        }
      });
      const marker = L.marker([lat, lng], {
        icon: createDotIcon('#3B82F6', '#1E3A8A'),
      }).addTo(mapInstanceRef.current);
      marker.bindPopup(`<b>${assetName || 'Asset'}</b>`);
      return;
    }

    // Create new map instance
    const map = L.map(mapContainerRef.current, {
      center: [lat, lng],
      zoom: 14,
      zoomControl: true,
      attributionControl: false,
    });

    // Geoapify normal map tile layer
    L.tileLayer(
      `https://maps.geoapify.com/v1/tile/osm-carto/{z}/{x}/{y}.png?apiKey=${apiKey}`,
      {
        maxZoom: 20,
        attribution: '&copy; <a href="https://www.geoapify.com/">Geoapify</a>',
      }
    ).addTo(map);

    // Asset location marker (blue)
    const marker = L.marker([lat, lng], {
      icon: createDotIcon('#3B82F6', '#1E3A8A'),
    }).addTo(map);
    marker.bindPopup(`<b>${assetName || 'Asset'}</b>`);

    mapInstanceRef.current = map;

    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, [lat, lng, assetName, apiKey, isLoaded]);

  if (loadError) {
    return (
      <div className="w-full h-full min-h-[300px] rounded-2xl overflow-hidden relative z-0 flex items-center justify-center bg-slate-900/60 border border-white/10">
        <div className="text-center p-6">
          <div className="text-red-400 text-sm font-medium mb-1">Map Error</div>
          <div className="text-white/40 text-xs">Failed to load map: {loadError}</div>
        </div>
      </div>
    );
  }

  if (!isLoaded) {
    return (
      <div className="w-full h-full min-h-[300px] rounded-2xl overflow-hidden relative z-0 flex items-center justify-center bg-slate-900/60 border border-white/10">
        <div className="flex items-center gap-3 text-blue-400">
          <div className="w-5 h-5 border-2 border-blue-400 border-t-transparent rounded-full animate-spin"></div>
          <span className="text-sm font-medium">Loading Map...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full h-full min-h-[300px] rounded-2xl overflow-hidden relative z-0">
      <div
        ref={mapContainerRef}
        style={{ width: '100%', height: '100%', minHeight: '300px', borderRadius: '1rem' }}
      />
      {/* Overlay gradient to blend map with UI */}
      <div className="absolute inset-0 bg-gradient-to-t from-[#060e20] via-transparent to-transparent pointer-events-none z-[10]"></div>
    </div>
  );
};

export default AssetMap;
