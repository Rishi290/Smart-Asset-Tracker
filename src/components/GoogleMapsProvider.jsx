import React, { createContext, useContext } from 'react';

const GeoapifyContext = createContext({
  apiKey: '',
  routingKey: '',
  isLoaded: true,
  loadError: null,
});

export const GoogleMapsProvider = ({ children }) => {
  const apiKey = import.meta.env.VITE_GEOAPIFY_API_KEY;
  const routingKey = import.meta.env.VITE_GEOAPIFY_ROUTING_KEY;

  return (
    <GeoapifyContext.Provider value={{ apiKey, routingKey, isLoaded: !!apiKey, loadError: apiKey ? null : 'Missing Geoapify API key' }}>
      {children}
    </GeoapifyContext.Provider>
  );
};

export const useGoogleMaps = () => useContext(GeoapifyContext);
