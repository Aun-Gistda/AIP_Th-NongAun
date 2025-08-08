import React, { useState, useEffect, useRef, useCallback } from "react";
import {
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Box,
  Typography,
} from "@mui/material";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
// import L from "leaflet";

import { useLegends } from "../2D/LegendsContext2D";
import { useMap } from "react-leaflet";
import "esri-leaflet";

// Mock ข้อมูลแผนที่ภาพถ่าย
const mockNavaidPoints = [
  // {
  //   id: 1,
  //   name: "Flight 24",
  //   legend: "/assets/img/test_legend.png",
  //   img: "/assets/img/test_bg.png",
  //   url: "https://giportal.mot.go.th/arcgis/rest/services/AeroThaiGISTDA/AerodromeReferencePoint/MapServer/0",

  //   icon: "/assets/map_icon/ARP.jpg",
  // },
  {
    id: 2,
    name: "Control Survey Network",
    legend: "/assets/img/test_legend.png",
    img: "/assets/img/test_bg.png",
    url: "https://giportal.mot.go.th/arcgis/rest/services/AeroThaiGISTDA/Control_Survey_Network/MapServer/0",

    icon: "/assets/map_icon/ARP.jpg",
  },
  {
    id: 3,
    name: " Significant Point",
    legend: "/assets/img/test_legend.png",
    img: "/assets/img/test_bg.png",
    url: "https://giportal.mot.go.th/arcgis/rest/services/AeroThaiGISTDA/SignificantPoints/MapServer/0",

    icon: "/assets/map_icon/ARP.jpg",
  },
];

const MapAccordion = ({
  id = "other",
  prefixId = "other",
  title = "ข้อมูลที่เกี่ยวข้อง",
  items = mockNavaidPoints,
  onLayerChange,
}) => {
  const map = useMap();

  // สร้าง key เฉพาะสำหรับแต่ละ component
  const expandedKey = `accordionExpanded_${id}`;
  const layersKey = `activeLayers_${id}`;

  // โหลดค่า expanded แยกตาม id
  const [expanded, setExpanded] = useState(() => {
    const saved = localStorage.getItem(expandedKey);
    return saved === "true";
  });

  const handleAccordionChange = (event, isExpanded) => {
    setExpanded(isExpanded);
    localStorage.setItem(expandedKey, isExpanded);
  };

  const [activeLayers, setActiveLayers] = useState(() => {
    const saved = localStorage.getItem(layersKey);
    return saved ? JSON.parse(saved) : [];
  });

  const [leafletLayers, setLeafletLayers] = useState({});
  const { setActiveLegends } = useLegends();

  // ใน context
  const legendsKey = `infolegends_${id}`;

  useEffect(() => {
      try {
        const stored = localStorage.getItem(legendsKey);
        if (stored) {
          const parsedLegends = JSON.parse(stored);
          // ตรวจสอบว่าเป็น array หรือไม่
          if (Array.isArray(parsedLegends)) {
            setActiveLegends(parsedLegends);
          }
        }
      } catch (error) {
        console.warn("Failed to load legends from localStorage:", error);
        // ถ้า parse ไม่ได้ ให้เคลียร์ localStorage
        localStorage.removeItem(legendsKey);
        localStorage.removeItem(`${legendsKey}_count`);
      }
    }, [legendsKey]);
  
    const updateLegends = useCallback(
      (newLegends, source) => {
        setActiveLegends((prev) => {
          const filtered = prev.filter((legend) => legend.source !== source);
          const updated = [...filtered, ...newLegends];
  
          try {
            localStorage.setItem(legendsKey, JSON.stringify(updated));
            localStorage.setItem(`${legendsKey}_count`, updated.length.toString());
          } catch (error) {
            console.warn("Failed to save legends to localStorage:", error);
          }
  
          return updated;
        });
      },
      [legendsKey]
    );
    
  
    const loadedLayers = useRef({});
  
    // Add Layer
    const addLayerToMap = async (layerData, compositeId) => {
      console.log(`Adding layer to map:`, layerData.name);
  
      if (!map) {
        console.error(`No map instance available`);
        return;
      }
  
      // ป้องกันโหลดซ้ำ
      if (loadedLayers.current[compositeId]) {
        console.warn(`Layer ${compositeId} already loaded. Skipping...`);
        return;
      }
  
      // ตั้งสถานะว่ากำลังโหลด
      loadedLayers.current[compositeId] = true;
  
      try {
        let layerGroup = L.layerGroup();
  
        if (layerData.url.includes("/MapServer/")) {
          const baseUrl = layerData.url;
          const queryUrl = `${baseUrl}/query?where=1%3D1&outFields=*&outSR=4326&f=geojson`;
  
          const response = await fetch(queryUrl);
          const geojson = await response.json();
  
          console.log(`JSON features loaded:`, geojson.features?.length);
  
          // สร้าง icon จาก layerData.icon
          const icon = L.icon({
            iconUrl: layerData.icon,
            iconSize: [32, 32], // ปรับขนาดได้ตามชอบ
            iconAnchor: [16, 32], // จุดยึด icon (ตรงกลางล่าง)
            popupAnchor: [0, -32], // จุดแสดง popup จาก icon
          });
  
          geojson.features.forEach((feature) => {
            const coords = feature.geometry?.coordinates;
            if (!coords || coords.length < 2) return;
  
            const latlng = [coords[1], coords[0]];
            const props = feature.properties || {};
  
            // สร้าง marker แบบใช้ icon
            const marker = L.marker(latlng, { icon });
  
            // สร้าง popup จาก properties
            let popupContent = "<div>";
            for (let key in props) {
              if (props[key]) {
                popupContent += `<div>${key}: ${props[key]}</div>`;
              }
            }
            popupContent += "</div>";
  
            marker.bindPopup(popupContent);
            marker.addTo(layerGroup);
          });
  
          layerGroup.addTo(map);
  
          // เพิ่ม layer ใหม่ โดยไม่ลบของเก่า
          setLeafletLayers((prev) => ({
            ...prev,
            [compositeId]: layerGroup,
          }));
  
          console.log(`Layer added successfully from JSON: ${layerData.name}`);
        }
      } catch (error) {
        console.error(`Error adding layer ${layerData.name}:`, error);
        alert(`ไม่สามารถเพิ่มเลเยอร์ ${layerData.name} ได้: ${error.message}`);
  
        loadedLayers.current[compositeId] = false;
  
        setActiveLayers((prev) => prev.filter((id) => id !== compositeId));
        setActiveLegends((prev) => prev.filter((leg) => leg.id !== compositeId));
      }
    };
  
    // เก็บ Layer ไว้บน Map เมื่อรีโหลด
    useEffect(() => {
      const savedLayers = localStorage.getItem(layersKey);
      if (savedLayers) {
        const savedActiveLayers = JSON.parse(savedLayers);
        setActiveLayers(savedActiveLayers);
  
        // โหลดเลเยอร์ที่เคยเปิดไว้ทุกอัน
        savedActiveLayers.forEach(async (layerId) => {
          const layerData = items.find(
            (item) => `${prefixId}_${item.id}` === layerId
          );
          if (layerData) {
            await addLayerToMap(layerData, layerId);
          }
        });
      }
    }, [map, items]);
  
    // Remove Layer
    const removeLayerFromMap = (compositeId) => {
      console.log(`Request to remove layer: ${compositeId}`);
  
      if (!map) {
        console.error("No map instance available.");
        return;
      }
  
      setLeafletLayers((prev) => {
        const layer = prev[compositeId];
        console.log("Current leafletLayers state:", Object.keys(prev));
        console.log("Looking for layer:", compositeId, "Found:", !!layer);
  
        if (layer) {
          if (map.hasLayer(layer)) {
            map.removeLayer(layer);
            console.log(`Removed layer from map: ${compositeId}`);
          } else {
            console.warn(`Layer ${compositeId} was not on the map`);
          }
  
          // ลบออกจาก tracking
          loadedLayers.current[compositeId] = false;
          console.log(`Reset loaded layer tracking: ${compositeId}`);
  
          // ลบออกจาก leafletLayers
          const updated = { ...prev };
          delete updated[compositeId];
          console.log(`Cleaned up layer state: ${compositeId}`);
          return updated;
        } else {
          console.warn(`No such layer in leafletLayers: ${compositeId}`);
          console.log("Available layers:", Object.keys(prev));
          return prev; // ไม่เปลี่ยนอะไร
        }
      });
    };
  
    // Clear Layer
    const clearAllLayers = useCallback(() => {
      if (!map) return;
  
      Object.values(leafletLayers).forEach((layer) => {
        if (map.hasLayer(layer)) {
          map.removeLayer(layer);
        }
      });
  
      Object.keys(loadedLayers.current).forEach((key) => {
        loadedLayers.current[key] = false;
      });
  
      setLeafletLayers({});
      setActiveLayers([]);
      localStorage.setItem(layersKey, JSON.stringify([]));
      updateLegends([], id);
  
      console.log("Cleared all layers");
    }, [
      map,
      leafletLayers,
      loadedLayers,
      layersKey,
      id,
      setLeafletLayers,
      setActiveLayers,
      updateLegends,
    ]);
  
    // useEffect จะไม่เปลี่ยน dependencies อีกแล้ว
    useEffect(() => {
      const handleClearAll = () => {
        clearAllLayers();
      };
  
      window.addEventListener("clearAllLayers", handleClearAll);
  
      return () => {
        window.removeEventListener("clearAllLayers", handleClearAll);
      };
    }, [clearAllLayers]);
  
    // Toggle layer
    const toggleLayer = async (type) => {
      const layerData = items.find((item) => `${prefixId}_${item.id}` === type);
      if (!layerData) return;
  
      console.log("toggleLayer called with:", type);
  
      const isCurrentlyActive = activeLayers.includes(type);
  
      if (!isCurrentlyActive) {
        // กำลังจะเปิด layer
        console.log(`Activating layer: ${type}`);
  
        // เพิ่มใน activeLayers ก่อน
        const newLayers = [...activeLayers, type];
        setActiveLayers(newLayers);
        localStorage.setItem(layersKey, JSON.stringify(newLayers));
  
        // จากนั้นเพิ่มเลเยอร์ในแมพ
        await addLayerToMap(layerData, type);
  
        // อัปเดต legends และ callback
        const selectedLayers = items.filter((item) =>
          newLayers.includes(`${prefixId}_${item.id}`)
        );
        const legends = selectedLayers.map(({ name, legend }) => ({
          name,
          legend,
          source: id,
        }));
        updateLegends(legends, id);
  
        if (onLayerChange) {
          onLayerChange({
            activeLayers: newLayers,
            addedLayer: layerData,
            removedLayer: null,
          });
        }
      } else {
        // กำลังจะปิด layer
        console.log(`Deactivating layer: ${type}`);
  
        // ลบเลเยอร์จากแมพก่อน
        removeLayerFromMap(type);
  
        // จากนั้นลบจาก activeLayers
        const newLayers = activeLayers.filter((t) => t !== type);
        setActiveLayers(newLayers);
        localStorage.setItem(layersKey, JSON.stringify(newLayers));
  
        // อัปเดต legends และ callback
        const selectedLayers = items.filter((item) =>
          newLayers.includes(`${prefixId}_${item.id}`)
        );
        const legends = selectedLayers.map(({ name, legend }) => ({
          name,
          legend,
          source: id,
        }));
        updateLegends(legends, id);
  
        if (onLayerChange) {
          onLayerChange({
            activeLayers: newLayers,
            addedLayer: null,
            removedLayer: layerData,
          });
        }
      }
    };
  
    // ทำความสะอาดเลเยอร์เมื่อ component ถูก unmount
    // ไม่ต้องใส่ ependencies: 'leafletLayers' and 'map' ใส่ละแม่งบัคไอ่สัด
    useEffect(() => {
      return () => {
        Object.values(leafletLayers).forEach((layer) => {
          if (map && layer) {
            map.removeLayer(layer);
          }
        });
      };
    }, []);

  return (
    <Accordion
      expanded={expanded}
      onChange={handleAccordionChange}
      sx={{ boxShadow: "none", mb: "40px" }}
    >
      <AccordionSummary
        expandIcon={
          <ExpandMoreIcon
            sx={{
              color: "#1976d2",
              borderRadius: "50%",
              transition: "all 0.2s ease-in-out",
              "&:hover": {
                color: "#fff",
                bgcolor: "#8CB5DE",
              },
            }}
          />
        }
        aria-controls={`panel-${id}-content`}
        id={`panel-${id}-header`}
        sx={{
          boxShadow: "none",
          transition: "all 0.2s ease-in-out",
          "&:hover": {
            color: "#1976d2",
          },
        }}
      >
        <Typography sx={{ fontFamily: '"Noto Sans Thai", sans-serif' }}>
          {title} {activeLayers.length > 0 && `(${activeLayers.length})`}
        </Typography>
      </AccordionSummary>

      <AccordionDetails>
        {/* ปุ่มสำหรับจัดการเลเยอร์ทั้งหมด */}
        {activeLayers.length > 0 && (
          <Box sx={{ mb: 2, textAlign: "center" }}>
            <Typography
              variant="body2"
              onClick={clearAllLayers}
              sx={{
                color: "#1976d2",
                cursor: "pointer",
                textDecoration: "underline",
                "&:hover": { color: "#0d47a1" },
              }}
            >
              ล้างเลเยอร์ทั้งหมด
            </Typography>
          </Box>
        )}

        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: "repeat(3, 1fr)",
            gap: 2,
            mb: "40px"
          }}
        >
          {items.map(({ id, name, img }) => {
            const compositeId = `${prefixId}_${id}`;
            const isActive = activeLayers.includes(compositeId);
            return (
              <Box
                key={compositeId}
                onClick={() => toggleLayer(compositeId)}
                sx={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  cursor: "pointer",
                  "&:hover .boxImage": {
                    backgroundColor: "#f1f1f1",
                  },
                }}
              >
                <Box
                  className="boxImage"
                  sx={{
                    width: "100%",
                    height: 60,
                    borderRadius: 2,
                    backgroundColor: isActive ? "#e0f7fa" : "#e0e0e0",
                    transition: "background-color 0.2s",
                    boxShadow: isActive ? "0 0 4px #0756A4" : "none",
                    backgroundImage: `url(${img})`,
                    backgroundSize: "cover",
                    backgroundPosition: "center center",
                    backgroundRepeat: "no-repeat",
                    position: "relative",
                  }}
                >
                  {/* แสดง indicator เมื่อเลเยอร์ active */}
                  {isActive && (
                    <Box
                      sx={{
                        position: "absolute",
                        top: 4,
                        right: 4,
                        width: 12,
                        height: 12,
                        borderRadius: "50%",
                        backgroundColor: "#4caf50",
                        border: "2px solid #fff",
                      }}
                    />
                  )}
                </Box>
                <Typography
                  sx={{
                    fontWeight: isActive ? 600 : 500,
                    fontFamily: '"Noto Sans Thai", sans-serif',
                    textAlign: "left",
                    mt: 1,
                    fontSize: "12px",
                    color: isActive ? "#1976d2" : "inherit",
                  }}
                >
                  {name}
                </Typography>
              </Box>
            );
          })}
        </Box>
      </AccordionDetails>
    </Accordion>
  );
};

export default MapAccordion;
