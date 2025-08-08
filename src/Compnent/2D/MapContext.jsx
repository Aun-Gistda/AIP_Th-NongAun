import React, { createContext, useContext, useState } from 'react';
import L from 'leaflet';

const MapContext = createContext();

export const MapProvider = ({ children }) => {
  const [mapInstance, setMapInstance] = useState(null);
  const [leafletLayers, setLeafletLayers] = useState({});

  const addLayer = (layerId, layerObj) => {
    if (mapInstance && layerObj) {
      if (leafletLayers[layerId]) {
        removeLayer(layerId); // ลบก่อนถ้ามี
      }
      layerObj.addTo(mapInstance);
      setLeafletLayers((prev) => ({ ...prev, [layerId]: layerObj }));
    }
  };

  const removeLayer = (layerId) => {
    if (mapInstance && leafletLayers[layerId]) {
      mapInstance.removeLayer(leafletLayers[layerId]);
      setLeafletLayers((prev) => {
        const newLayers = { ...prev };
        delete newLayers[layerId];
        return newLayers;
      });
    }
  };

  const clearAllLayers = () => {
    if (!mapInstance) return;
    Object.values(leafletLayers).forEach(layer => {
      mapInstance.removeLayer(layer);
    });
    setLeafletLayers({});
  };

  return (
    <MapContext.Provider
      value={{
        mapInstance,
        setMapInstance,
        addLayer,
        removeLayer,
        clearAllLayers,
        leafletLayers,
      }}
    >
      {children}
    </MapContext.Provider>
  );
};

export const useMapContext = () => {
  const context = useContext(MapContext);
  if (!context) throw new Error("useMapContext must be used within MapProvider");
  return context;
};
