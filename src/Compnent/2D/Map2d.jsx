// Map2D.jsx
import React, { useState, useEffect, useRef } from "react";
import { MapContainer, TileLayer } from "react-leaflet";

import "leaflet/dist/leaflet.css";
import L from "leaflet";
import markerIcon2x from "leaflet/dist/images/marker-icon-2x.png";
import markerIcon from "leaflet/dist/images/marker-icon.png";
import markerShadow from "leaflet/dist/images/marker-shadow.png";
import { useMap } from "react-leaflet";

import Control2D from "../2D/ControlMap2D";
import LayerControl2D from "../2D/LayerControl";

import "./Map2d.css";

import { LegendsProvider } from "../2D/LegendsContext2D";
import { MapProvider } from "../2D/MapContext";

// แก้ปัญหา marker ไม่แสดง
L.Icon.Default.mergeOptions({
  iconRetinaUrl: markerIcon2x,
  iconUrl: markerIcon,
  shadowUrl: markerShadow,
});

const basemaps = {
  lightgray: {
    url: "https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Base/MapServer/tile/{z}/{y}/{x}",
    attribution:
      '&copy; <a href="https://www.openstreetmap.org/copyright">LightGray</a> contributors',
    name: "Light Gray",
    imgUrl:
      "https://www.arcgis.com/sharing/rest/content/items/983b312ebd9b4d15a02e00f50acdb1c1/info/thumbnail/thumbnail1659481691967.png",
  },

  windy: {
    url: "https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Base/MapServer/tile/{z}/{y}/{x}",
    attribution:
      '&copy; <a href="https://www.openstreetmap.org/copyright">LightGray</a> contributors',
    name: "Windy",
    imgUrl: "/assets/img/logo/WindyLogo.webp",
  },

  osm: {
    url: "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",
    attribution:
      '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
    name: "Open Street Map",
    imgUrl:
      "https://www.arcgis.com/sharing/rest/content/items/afa007556f2e4d66831d1e9b693e023e/info/thumbnail/thumbnail1730084162828.png",
  },
  esri: {
    url: "https://services.arcgisonline.com/arcgis/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
    attribution:
      "&copy; Esri, Maxar, Earthstar Geographics, and the GIS user community",
    name: "Satlelite",
    imgUrl:
      "https://www.arcgis.com/sharing/rest/content/items/10df2279f9684e4a9f6a7f08febac2a9/info/thumbnail/thumbnail1584118328864.jpeg",
  },

  topo: {
    url: "https://server.arcgisonline.com/ArcGIS/rest/services/World_Topo_Map/MapServer/tile/{z}/{y}/{x}",
    attribution:
      "&copy; Esri, Maxar, Earthstar Geographics, and the GIS user community",
    name: "Open Topo Map",
    imgUrl:
      "https://upload.wikimedia.org/wikipedia/commons/7/79/Topographic_map_example.png",
  },
};

const MapHandler = ({ onMapReady }) => {
  const map = useMap();

  useEffect(() => {
    onMapReady(map);
  }, [map, onMapReady]);

  return null;
};

const NonClickableWrapper = ({ children, className, style }) => {
  const wrapperRef = useRef(null);

  useEffect(() => {
    if (wrapperRef.current) {
      // ป้องกันการคลิกทะลุไปที่ map
      L.DomEvent.disableClickPropagation(wrapperRef.current);
      L.DomEvent.disableScrollPropagation(wrapperRef.current);
    }
  }, []);

  return (
    <div ref={wrapperRef} className={className} style={style}>
      {children}
    </div>
  );
};

const Map2D = () => {
  const [currentBasemapKey, setCurrentBasemapKey] = useState("lightgray");
  const [mapInstance, setMapInstance] = useState(null);

  return (
    <LegendsProvider>
      <MapProvider>
        <div style={{ height: "100vh", width: "100%", position: "relative" }}>
          <MapContainer
            center={[13.776196230882995, 100.45824053604659]}
            zoom={6}
            scrollWheelZoom={true}
            style={{ height: "100%", width: "100%" }}
            zoomControl={false}
            whenCreated={(map) => setMapInstance(map)}
          >
            <NonClickableWrapper
              className="layer-control"
              style={{
                position: "absolute",
                top: "10px",
                right: "10px",
                zIndex: 1000,
                borderRadius: "4px",
                padding: "8px",
              }}
            >
              <LayerControl2D mapInstance={mapInstance} />
            </NonClickableWrapper>

            <TileLayer
              attribution={basemaps[currentBasemapKey].attribution}
              url={basemaps[currentBasemapKey].url}
              minZoom={3}
              maxZoom={15}
            />

            <Control2D
              basemaps={basemaps}
              currentBasemapKey={currentBasemapKey}
              onChangeBasemap={setCurrentBasemapKey}
            />

            <MapHandler onMapReady={setMapInstance} />
          </MapContainer>
        </div>
      </MapProvider>
    </LegendsProvider>
  );
};

export default Map2D;
