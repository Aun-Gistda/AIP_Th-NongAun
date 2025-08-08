import React, { useEffect, useRef, useState } from "react";
import "./Map3D.css";
import Control3D from "../3D/ControlMap3D";
import "@arcgis/map-components/components/arcgis-scene";
import "@arcgis/map-components/components/arcgis-zoom";
import "@arcgis/map-components/components/arcgis-legend";
import "@arcgis/map-components/components/arcgis-search";
import SceneLayer from "@arcgis/core/layers/SceneLayer";

// ใช้ built-in basemap ของ ArcGIS แทน
const basemaps3D = {
  lightGray: {
    id: "gray-vector",
    name: "Light Gray",
    imgUrl:
      "https://www.arcgis.com/sharing/rest/content/items/983b312ebd9b4d15a02e00f50acdb1c1/info/thumbnail/thumbnail1659481691967.png",
  },
  osm: {
    id: "osm",
    name: "Open Street Map",
    imgUrl:
      "https://www.arcgis.com/sharing/rest/content/items/afa007556f2e4d66831d1e9b693e023e/info/thumbnail/thumbnail1730084162828.png",
  },
  satellite: {
    id: "satellite",
    name: "Satellite",
    imgUrl:
      "https://www.arcgis.com/sharing/rest/content/items/10df2279f9684e4a9f6a7f08febac2a9/info/thumbnail/thumbnail1584118328864.jpeg",
  },
  topo: {
    id: "topo-vector",
    name: "Topo",
    imgUrl:
      "https://upload.wikimedia.org/wikipedia/commons/7/79/Topographic_map_example.png",
  },
};

const Map3d = ({
  longitude = 100.54239402853361,
  latitude = 13.650164654267035,
  zoom = 18,
  itemId = "9a542f6755274436985617a462ffdf44",
}) => {
  const sceneRef = useRef(null);
  const [sceneView, setSceneView] = useState(null);
  const [currentBasemapKey, setCurrentBasemapKey] = useState("lightGray");

  // ฟังก์ชันเปลี่ยน basemap แบบง่าย
  const onChangeBasemap = async (key) => {
    // console.log("Change basemap to:", key);

    if (!sceneView || !sceneView.map) {
      console.warn("SceneView or map not ready");
      return;
    }

    const config = basemaps3D[key];
    if (!config) {
      console.warn("Basemap config not found for key:", key);
      return;
    }

    try {
      // ใช้ basemap id โดยตรง
      sceneView.map.basemap = config.id;
      setCurrentBasemapKey(key);

      // console.log("Basemap changed successfully to:", key);
    } catch (error) {
      console.error("Failed to change basemap:", error);
    }
  };

  useEffect(() => {
    const setup = async () => {
      if (!sceneRef.current) return;

      try {
        const view = await sceneRef.current.view;
        const scene = view.map;
        setSceneView(view);

        // เพิ่ม layer LOD123 BMA 2025
        const bmaSceneLayer = new SceneLayer({
          url: "https://cpudgiportal.bangkok.go.th/arcgis/rest/services/Hosted/LOD123_BMA_2025/SceneServer",
          title: "LOD123 BMA 2025",
          popupTemplate: null,
        });
        scene.add(bmaSceneLayer);

        // ตั้งค่า environment
        view.environment = {
          lighting: {
            directShadowsEnabled: true,
            ambientOcclusionEnabled: true,
            date: new Date("2023-07-09T12:00:00"),
          },
          atmosphere: {
            quality: "high",
          },
        };

        // console.log("Scene setup completed");
      } catch (error) {
        console.error("Error setting up scene:", error);
      }
    };

    setup();
  }, []);

  // ตั้งค่า basemap เริ่มต้น
  useEffect(() => {
    if (sceneView && sceneView.map) {
      onChangeBasemap(currentBasemapKey);
    }
  }, [sceneView]);

  return (
    <div
      id="map-container"
      style={{ height: "100vh", width: "100%", position: "absolute" }}
    >
      <arcgis-scene
        ref={sceneRef}
        item-id={itemId}
        center={`${longitude},${latitude}`}
        zoom={zoom}
        camera-tilt="80"
        camera-heading="0"
        style={{ width: "100%", height: "100vh" }}
      ></arcgis-scene>
      <Control3D
        view={sceneView}
        basemaps={basemaps3D}
        currentBasemapKey={currentBasemapKey}
        onChangeBasemap={onChangeBasemap}
      />
    </div>
  );
};

export default Map3d;
