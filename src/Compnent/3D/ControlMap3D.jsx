import React, { useState, useRef, useEffect } from "react";
// import { useMap, useMapEvents, Marker, Popup } from "react-leaflet";
import {
  Box,
  Button,
  Tooltip,
  IconButton,
  Typography,
  InputBase,
  FormControl,
  Select,
  MenuItem,
  Dialog,
  DialogTitle,
  DialogContent,
  FormLabel,
  RadioGroup,
  FormControlLabel,
  Radio,
  DialogActions,
} from "@mui/material";

// import "leaflet-draw/dist/leaflet.draw.css";
// import L from "leaflet";
// import "leaflet-draw";
// import * as turf from "@turf/turf";

import "./ControlMap3D.css";
import Writing from "../Other/Writing.jsx";

import Graphic from "@arcgis/core/Graphic";
import Point from "@arcgis/core/geometry/Point";
import PictureMarkerSymbol from "@arcgis/core/symbols/PictureMarkerSymbol";
import GraphicsLayer from "@arcgis/core/layers/GraphicsLayer";
import Popup from "@arcgis/core/widgets/Popup";
import AreaMeasurement3D from "@arcgis/core/widgets/AreaMeasurement3D";
import DistanceMeasurement3D from "@arcgis/core/widgets/DirectLineMeasurement3D";

///////////////////// ICON /////////////////////
import MyLocationIcon from "@mui/icons-material/MyLocation";
import AddIcon from "@mui/icons-material/Add";
import RemoveIcon from "@mui/icons-material/Remove";
import HomeRoundedIcon from "@mui/icons-material/HomeRounded";
import MapRoundedIcon from "@mui/icons-material/MapRounded";
import LocalPrintshopRoundedIcon from "@mui/icons-material/LocalPrintshopRounded";
import NavigationRoundedIcon from "@mui/icons-material/NavigationRounded";
import SearchOutlinedIcon from "@mui/icons-material/SearchOutlined";
import StraightenRoundedIcon from "@mui/icons-material/StraightenRounded";
import ViewInArRoundedIcon from "@mui/icons-material/ViewInArRounded";
import Distance from "@mui/icons-material/EarbudsRounded";
import RoundedCornerRoundedIcon from "@mui/icons-material/RoundedCornerRounded";
import RadioButtonUncheckedRoundedIcon from "@mui/icons-material/RadioButtonUncheckedRounded";
import ContentCopyIcon from "@mui/icons-material/ContentCopy";
import RefreshRoundedIcon from "@mui/icons-material/RefreshRounded";

// import IconButton from "@mui/material/IconButton";
// import ContentCopyIcon from "@mui/icons-material/ContentCopy";
import DeleteOutlineRoundedIcon from "@mui/icons-material/DeleteOutlineRounded";
// import Tooltip from "@mui/material/Tooltip";
import ReactDOMServer from "react-dom/server";
import LocationOnIcon from "@mui/icons-material/LocationOn";
import CloseIcon from "@mui/icons-material/Close";

import * as reactiveUtils from "@arcgis/core/core/reactiveUtils";

const Control3D = ({ view, basemaps, currentBasemapKey, onChangeBasemap }) => {
  // const map = useMap();
  const [hovered, setHovered] = useState(false);
  const [inputValue, setInputValue] = useState("");

  // const [showButtons, setShowButtons] = useState(false);

  const [heading, setHeading] = useState(0);

  useEffect(() => {
    if (!view) return;

    view.when(() => {
      const handle = reactiveUtils.watch(
        () => view.camera.heading,
        (newHeading) => {
          // console.log("🧭 heading (SceneView):", newHeading);
          setHeading(newHeading);
        }
      );

      return () => handle.remove();
    });
  }, [view]);

  const handleCompassClick = () => {
    if (!view) return;

    view.goTo(
      {
        heading: 0,
        tilt: 0,
        rotation: 0,
      },
      {
        duration: 700,
      }
    );
  };

  //////////////////// หมุน Map ////////////////////

  const buttonStyle = (active) => ({
    width: "36px",
    height: "36px",
    bgcolor: active ? "#1565c0" : "#fff",
    boxShadow: active
      ? "0px 4px 8px rgba(21, 101, 192, 0.5)" // เงาสีฟ้าเมื่อ active
      : "0px 4px 4px -1px rgba(12, 12, 13, 0.1), 0px 4px 4px -1px rgba(12, 12, 13, 0.05)",
    borderRadius: "8px",
    "&:hover": {
      bgcolor: active ? "#1565c0" : "#fff",
    },
    minWidth: "unset",
    boxSizing: "border-box",
  });

  /////////// measurment ///////////
  // widjet

  const [isMeasuring, setIsMeasuring] = useState(false);
  const [showButtons, setShowButtons] = useState(false);
  const [activeMeasureType, setActiveMeasureType] = useState(null);
  const measurementRef = useRef(null);
  const measurementContainerRef = useRef(null);
  // const [measurement, setMeasurement] = useState(null);
  // const [unit, setUnit] = useState("");

  const toggleButtons = () => {
    if (!view) return;

    // ✅ ปิด Measurement Widget ถ้ามี
    if (measurementRef.current) {
      view.ui.remove(measurementRef.current);
      measurementRef.current.destroy();
      measurementRef.current = null;
    }

    // ✅ เคลียร์สถานะการวัด
    setActiveMeasureType(null);

    if (isMeasuring) {
      // ถ้ากำลังวัดอยู่ ให้หยุดการวัด
      setIsMeasuring(false);
      setShowButtons(false);

      // ถ้ามีฟังก์ชัน clear การวัดแบบวาดด้วยมือ เช่น draw, ให้เรียก:
      // clearExistingDraw();
    } else {
      // ถ้ายังไม่ได้วัด ให้เปิดแถบเครื่องมือ
      setShowButtons(!showButtons);
    }
  };

  const startAreaMeasurement = () => {
    if (!view) return;

    // ✅ ถ้า widget ถูกเปิดอยู่แล้ว → ปิด
    if (activeMeasureType === "3D") {
      if (measurementRef.current) {
        view.ui.remove(measurementRef.current);
        measurementRef.current.destroy();
        measurementRef.current = null;
      }
      setActiveMeasureType(null); // ปิดสถานะ active
      return;
    }

    // ✅ ถ้ามี widget อื่นเปิดอยู่ → ปิดก่อน
    if (measurementRef.current) {
      view.ui.remove(measurementRef.current);
      measurementRef.current.destroy();
      measurementRef.current = null;
    }

    // ✅ เปิด AreaMeasurement3D ใหม่
    const areaWidget = new AreaMeasurement3D({
      view: view,
      container: measurementContainerRef.current
    });

    view.ui.add(areaWidget);
    measurementRef.current = areaWidget;
    setActiveMeasureType("3D");
  };

  const startDistanceMeasurement = () => {
    if (!view) return;

    // ✅ ถ้า widget วัดระยะเปิดอยู่แล้ว → ปิด
    if (activeMeasureType === "distance") {
      if (measurementRef.current) {
        view.ui.remove(measurementRef.current);
        measurementRef.current.destroy();
        measurementRef.current = null;
      }
      setActiveMeasureType(null);
      return;
    }

    // ✅ ถ้ามี widget อื่นเปิดอยู่ → ปิดก่อน
    if (measurementRef.current) {
      view.ui.remove(measurementRef.current);
      measurementRef.current.destroy();
      measurementRef.current = null;
    }

    // ✅ เปิด DistanceMeasurement3D ใหม่
    const distanceWidget = new DistanceMeasurement3D({
      view: view,
      container: measurementContainerRef.current
    });

    view.ui.add(distanceWidget);
    measurementRef.current = distanceWidget;
    setActiveMeasureType("distance");
  };

  // const clearExistingDraw = () => {
  //   if (drawnItemsRef.current) {
  //     drawnItemsRef.current.clearLayers();
  //   }

  //   // ปิด drawer ที่กำลังใช้งานอยู่
  //   if (drawerRef.current) {
  //     drawerRef.current.disable();
  //     drawerRef.current = null;
  //   }

  //   // รีเซ็ตค่าต่างๆ
  //   setMeasurement(null);
  //   setUnit("");
  //   setActiveMeasureType(null);
  // };
  /////////// measurment ///////////

  const handleZoomIn = () => {
    if (view) {
      const targetZoom = view.zoom + 1;

      view.goTo({ zoom: targetZoom }, { duration: 500 }).catch((error) => {
        if (error.name !== "AbortError") {
          console.error(error);
        }
      });
    }
  };

  const handleZoomOut = () => {
    if (view) {
      const targetZoom = view.zoom - 2;

      view.goTo({ zoom: targetZoom }, { duration: 500 }).catch((error) => {
        if (error.name !== "AbortError") {
          console.error(error);
        }
      });
    }
  };

  const [showCard, setShowCard] = React.useState(false);

  const handleToggleLayer = () => {
    setShowCard((prev) => !prev);
  };

  // Print Map

  const [openExport, setOpenExport] = useState(false);
  const [previewImage, setPreviewImage] = useState(null);
  // const [orientation, setOrientation] = useState("portrait");

  // const handleScreenShot = () => {
  //   setOpenExport(true);
  // };

  const handleClose = () => {
    setOpenExport(false);
  };

  ////////// EXPORT MAP //////////

  const [isWriting, setIsWriting] = useState(false);

  const generatePreviewImage = () => {
    if (!view || typeof view.takeScreenshot !== "function") {
      console.error(
        "view ไม่มีฟังก์ชัน takeScreenshot() หรือยังไม่ได้สร้าง view"
      );
      alert("ไม่สามารถแคปแผนที่ได้ เนื่องจาก view ไม่พร้อม");
      return;
    }

    setIsWriting(true);

    return view
      .takeScreenshot({ format: "png", quality: 1 })
      .then((screenshot) => {
        setIsWriting(false);
        // console.log(
        //   "[✅] สำเร็จ: แคปภาพขนาด",
        //   screenshot.dataUrl.length,
        //   "bytes"
        // );
        return screenshot.dataUrl; // base64 image
      })
      .catch((error) => {
        setIsWriting(false);
        console.error("[❌] เกิดข้อผิดพลาดระหว่าง takeScreenshot():", error);
        return null;
      });
  };

  const handleOpenExport = async () => {
    const preview = await generatePreviewImage();
    if (preview) {
      setPreviewImage(preview);
      setOpenExport(true);
    }
  };

  // ฟังก์ชัน export จริง (ดาวน์โหลด)
  const handleExport = () => {
    if (!previewImage) {
      alert("ไม่มีภาพตัวอย่างสำหรับ export");
      return;
    }
    const link = document.createElement("a");
    link.download = "map-export.jpg";
    link.href = previewImage;
    link.click();
    setOpenExport(false);
  };

  ////////// EXPORT MAP //////////

  const handleZoomTH = () => {
    view.goTo({
      target: [100.50218586358972, 13.786866274684108],
      zoom: 6,
    });
  };

  const handleRecenter = () => {
    if (!navigator.geolocation || !view) {
      alert("Geolocation หรือ Map ไม่พร้อมใช้งาน");
      return;
    }

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const lat = position.coords.latitude;
        const lng = position.coords.longitude;

        await view.when();
        await view.goTo({ center: [lng, lat], zoom: 16 });

        // สร้าง marker
        const markerEl = document.createElement("div");
        markerEl.className = "blinking-dot";
        markerEl.style.pointerEvents = "auto";

        // สร้าง tooltip element ซ่อนไว้ก่อน
        const tooltipEl = document.createElement("div");
        tooltipEl.style.position = "absolute";
        tooltipEl.style.padding = "8px 16px";
        tooltipEl.style.background = "white";
        tooltipEl.style.color = "#333333";
        tooltipEl.style.borderRadius = "8px";
        tooltipEl.style.fontSize = "13px";
        tooltipEl.style.whiteSpace = "nowrap";
        tooltipEl.style.visibility = "hidden";
        tooltipEl.textContent = `ตำแหน่งผู้ใช้งาน คลิกเพื่อลบ Marker`;

        // เพิ่ม tooltip ลง container map
        view.container.appendChild(tooltipEl);

        // ใช้ Graphic + DOM marker
        const pointGraphic = new Graphic({
          geometry: {
            type: "point",
            latitude: lat,
            longitude: lng,
          },
        });

        // เพิ่ม DOM marker ลงใน map UI
        view.ui.add(markerEl, "manual");

        const screenPoint = view.toScreen(pointGraphic.geometry);
        if (!screenPoint) {
          alert("ยังไม่สามารถแสดง marker ได้ (toScreen ยังไม่พร้อม)");
          return;
        }

        markerEl.style.position = "absolute";
        markerEl.style.transform = "translate(-50%, -50%)";
        markerEl.style.left = `${screenPoint.x}px`;
        markerEl.style.top = `${screenPoint.y}px`;

        // อัปเดตตำแหน่ง marker + tooltip เมื่อ map เคลื่อน
        const updatePosition = () => {
          const sp = view.toScreen(pointGraphic.geometry);
          if (sp) {
            markerEl.style.left = `${sp.x}px`;
            markerEl.style.top = `${sp.y}px`;
            tooltipEl.style.left = `${sp.x - 100}px`;
            tooltipEl.style.top = `${sp.y - 45}px`;
          }
        };

        updatePosition();
        const extentWatcher = view.watch("extent", updatePosition);

        // แสดง tooltip เมื่อ hover marker
        markerEl.addEventListener("mouseenter", () => {
          tooltipEl.style.visibility = "visible";
        });
        markerEl.addEventListener("mouseleave", () => {
          tooltipEl.style.visibility = "hidden";
        });

        // ลบ marker + tooltip เมื่อคลิกบน marker เอง
        markerEl.addEventListener("click", (evt) => {
          evt.stopPropagation(); // ป้องกัน event ไปกระทบ view อื่นๆ
          markerEl.remove();
          tooltipEl.remove();
          extentWatcher.remove();
          alert("ลบ Marker ออกแล้ว");
        });
      },
      (err) => {
        alert("ไม่สามารถหาตำแหน่งคุณได้");
        console.error(err);
      }
    );
  };

  // สร้าง ArcGIS Graphic Marker จาก React MUI Icon
  const createSvgIconBase64 = () => {
    const svg = `
      <svg fill="red" xmlns="http://www.w3.org/2000/svg" height="40" width="40" viewBox="0 0 24 24">
        <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5A2.5 2.5 0 1 1 14.5 9 2.5 2.5 0 0 1 12 11.5z"/>
      </svg>
    `;
    return "data:image/svg+xml;base64," + btoa(svg);
  };

  const [hoverLatLng, setHoverLatLng] = useState(null);
  const [selectedLatLng, setSelectedLatLng] = useState(null);
  const [copySuccess, setCopySuccess] = useState(false);
  const [markersLayer, setMarkersLayer] = useState(null);

  // ใช้ useRef เพื่อเก็บ reference ของ popup และ event handler
  // const customPopupRef = useRef(null);
  const clickHandlerRef = useRef(null);

  useEffect(() => {
    if (!view) return;

    let layer = view.map.findLayerById("markersLayer");
    if (!layer) {
      layer = new GraphicsLayer({ id: "markersLayer" });
      view.map.add(layer);
    }
    setMarkersLayer(layer);
  }, [view]);

  // จับ event pointermove และ contextmenu จาก ArcGIS view
  useEffect(() => {
    if (!view) return;

    let rightClickTimer = null;
    let isRightClickHold = false;

    const handlePointerMove = (evt) => {
      if (!selectedLatLng) {
        if (evt.x !== undefined && evt.y !== undefined) {
          const point = view.toMap({ x: evt.x, y: evt.y });
          if (point) {
            setHoverLatLng({ lat: point.latitude, lng: point.longitude });
          }
        }
      }
    };

    const handlePointerDown = (evt) => {
      if (evt.pointerType === "mouse" && evt.button === 2) {
        isRightClickHold = false;
        rightClickTimer = setTimeout(() => {
          isRightClickHold = true; // กดค้างเกิน 500ms ถือว่าเป็น holding
        }, 500);
      }
    };

    const handlePointerUp = (evt) => {
      if (evt.pointerType === "mouse" && evt.button === 2) {
        if (rightClickTimer) {
          clearTimeout(rightClickTimer);
          rightClickTimer = null;
        }
        // ถ้าไม่ได้กดค้าง (isRightClickHold === false) ให้เรียก context menu
        if (!isRightClickHold) {
          // สร้าง event contextmenu ปลอมๆเพื่อส่งไป handleContextMenu
          handleContextMenu(evt);
        }
      }
    };

    const handleContextMenu = (evt) => {
      evt.preventDefault();
      evt.stopPropagation();

      if (evt.x !== undefined && evt.y !== undefined) {
        const point = view.toMap({ x: evt.x, y: evt.y });
        if (point) {
          setSelectedLatLng({ lat: point.latitude, lng: point.longitude });
          setCopySuccess(false);
        }
      }
    };

    // ผูก event listeners
    const container = view.container;
    container.addEventListener("pointermove", handlePointerMove);
    container.addEventListener("pointerdown", handlePointerDown);
    container.addEventListener("pointerup", handlePointerUp);

    // ป้องกัน contextmenu เดิม
    container.addEventListener("contextmenu", (evt) => evt.preventDefault());

    return () => {
      container.removeEventListener("pointermove", handlePointerMove);
      container.removeEventListener("pointerdown", handlePointerDown);
      container.removeEventListener("pointerup", handlePointerUp);
      container.removeEventListener("contextmenu", (evt) =>
        evt.preventDefault()
      );
    };
  }, [view, selectedLatLng]);

  // เมื่อ selectedLatLng เปลี่ยน ให้เพิ่ม Marker ลง Layer และเปิด Popup ArcGIS
  useEffect(() => {
    const style = document.createElement("style");
    style.textContent = `
    .esri-popup__main-container {
      border-radius: 12px !important;
      box-shadow: 0 3px 14px rgba(0,0,0,0.4) !important;
    }
    .esri-popup__header {
      display: none !important;
    }
    .esri-popup__content {
      margin: 0 !important;
      padding: 0 !important;
    }
    .esri-popup__navigation {
      display: none !important;
    }
  `;
    document.head.appendChild(style);

    return () => {
      document.head.removeChild(style);
    };
  }, []);

  useEffect(() => {
    if (!markersLayer || !view) return;

    markersLayer.removeAll();

    if (!selectedLatLng) {
      if (view.popup && typeof view.popup.close === "function") {
        view.popup.close();
      }
      return;
    }

    // สร้าง Point geometry
    const point = {
      type: "point",
      latitude: selectedLatLng.lat,
      longitude: selectedLatLng.lng,
    };

    const symbol = new PictureMarkerSymbol({
      url: createSvgIconBase64(),
      width: 40,
      height: 40,
    });

    if (!view.popup) {
      view.popup = new Popup({ view });
    }

    view.popup.enabled = true;

    const customPopupTemplate = {
      title: null,
      content: `
      <div style="min-width:150px; text-align:start; color:#333; line-height:1.3; padding:10px;">
        <span style="color:#0756A4; font-weight:bold; font-size: 13px;">ตำแหน่งที่สนใจ</span><br/>
        <span style="font-size: 13px;">Lat: ${selectedLatLng.lat.toFixed(
          5
        )} Lon: ${selectedLatLng.lng.toFixed(5)}</span>
      </div>
    `,
      actions: [],
    };

    const graphic = new Graphic({
      geometry: point,
      symbol: symbol,
      attributes: {
        lat: selectedLatLng.lat.toFixed(5),
        lon: selectedLatLng.lng.toFixed(5),
      },
      popupTemplate: customPopupTemplate,
    });

    markersLayer.add(graphic);

    if (clickHandlerRef.current) {
      clickHandlerRef.current.remove();
      clickHandlerRef.current = null;
    }

    const clickHandler = view.on("click", (event) => {
      view.hitTest(event).then((response) => {
        const result = response.results.find(
          (r) => r.graphic && r.graphic.layer === markersLayer
        );

        if (result) {
          const { graphic } = result;
          const { lat, lon } = graphic.attributes;

          view.popup.open({
            title: null,
            content: `
            <div style="min-width:150px; text-align:start; color:#333; line-height:1.3; padding:8px;">
              <span style="color:#0756A4; font-weight:bold; font-size: 13px;">ตำแหน่งที่สนใจ</span><br/>
              <span style="font-size: 13px;">Lat: ${lat} Lon: ${lon}</span>
            </div>
          `,
            location: graphic.geometry,
          });
        } else {
          view.popup.close();
        }
      });
    });

    clickHandlerRef.current = clickHandler;

    return () => {
      if (clickHandlerRef.current) {
        clickHandlerRef.current.remove();
        clickHandlerRef.current = null;
      }
      if (view.popup && typeof view.popup.close === "function") {
        view.popup.close();
      }
    };
  }, [selectedLatLng, markersLayer, view]);

  // ฟังก์ชัน copy พิกัด
  const handleCopyClick = () => {
    if (!selectedLatLng) return;

    const text = `${selectedLatLng.lat.toFixed(
      5
    )}, ${selectedLatLng.lng.toFixed(5)}`;
    navigator.clipboard
      .writeText(text)
      .then(() => setCopySuccess(true))
      .catch(() => setCopySuccess(false));
  };

  // ฟังก์ชันลบ Marker
  const handleClearClick = () => {
    setSelectedLatLng(null);
    setCopySuccess(false);
  };

  return (
    <>
      {isWriting && <Writing />}

      <Box
        className="Map3D_Control"
        sx={{
          position: "absolute",
          top: "25px",
          left: "25px",
          zIndex: 1000,
          display: "flex",
          flexDirection: "column",
          gap: 1,
          p: 1,
          pointerEvents: "auto",
        }}
      >
        <Box sx={{ pb: "8px" }}>
          <Box
            onMouseEnter={() => setHovered(true)}
            onMouseLeave={() => setHovered(false)}
            sx={{
              display: "flex",
              alignItems: "center",
              transition: "width 0.3s ease",
              width: hovered ? "200px" : "40px",
              overflow: "hidden",
              bgcolor: "#fff",
              borderRadius: "50px",
              boxShadow:
                "0px 4px 4px -1px rgba(12, 12, 13, 0.1), 0px 4px 4px -1px rgba(12, 12, 13, 0.05)",
              padding: "4px 8px",
              boxSizing: "border-box",
            }}
          >
            <SearchOutlinedIcon sx={{ color: "#1565c0", flexShrink: 0 }} />
            <InputBase
              placeholder="ค้นหาสนามบิน . . ."
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              sx={{
                marginLeft: 1,
                flex: 1,
                opacity: hovered ? 1 : 0,
                transition: "opacity 0.3s ease",
              }}
            />
          </Box>
        </Box>

        <Box sx={{ pb: "8px" }}>
          <Tooltip
            title="แผนที่ 3 มิติ"
            placement="right"
            arrow
            slotProps={{
              tooltip: {
                sx: {
                  backgroundColor: "#1565c0",
                  color: "#fff",
                  fontSize: "12px",
                  borderRadius: "8px",
                  boxShadow: "0px 4px 8px rgba(7, 86, 164, 0.3)",
                  padding: "6px 12px",
                },
              },
              arrow: {
                sx: {
                  color: "#1565c0",
                },
              },
            }}
          >
            <Button
              variant="contained"
              // onClick={handleCompass}
              sx={{
                display: "flex",
                flexDirection: "row",
                justifyContent: "center",
                alignItems: "center",
                padding: "8px",
                width: "36px",
                height: "36px",
                bgcolor: "#0756A4",
                boxShadow:
                  "0px 4px 4px -1px rgba(12, 12, 13, 0.1), 0px 4px 4px -1px rgba(12, 12, 13, 0.05)",
                borderRadius: "8px",
                flex: "none",
                order: 0,
                alignSelf: "stretch",
                flexGrow: 0,
                "&:hover": {
                  bgcolor: "#1565c0",
                },
                minWidth: "unset",
                boxSizing: "border-box",
              }}
            >
              <Typography sx={{ fontSize: "14px", fontWeight: "bold" }}>
                2D
              </Typography>
            </Button>
          </Tooltip>
        </Box>

        <Tooltip
          title="เข็มทิศ"
          placement="right"
          arrow
          slotProps={{
            tooltip: {
              sx: {
                backgroundColor: "#1565c0",
                color: "#fff",
                fontSize: "12px",
                borderRadius: "8px",
                boxShadow: "0px 4px 8px rgba(7, 86, 164, 0.3)",
                padding: "6px 12px",
              },
            },
            arrow: {
              sx: {
                color: "#1565c0",
              },
            },
          }}
        >
          <Button
            onClick={handleCompassClick}
            variant="contained"
            sx={{
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
              padding: "8px",
              width: "36px",
              height: "36px",
              bgcolor: "#0756A4",
              boxShadow:
                "0px 4px 4px -1px rgba(12, 12, 13, 0.1), 0px 4px 4px -1px rgba(12, 12, 13, 0.05)",
              borderRadius: "8px",
              minWidth: "unset",
              boxSizing: "border-box",
              "&:hover": {
                bgcolor: "#1565c0",
              },
            }}
          >
            <NavigationRoundedIcon
              sx={{
                transform: `rotate(${-heading}deg)`,
                transition: "transform 0.8s cubic-bezier(0.33, 1, 0.68, 1)",
                transformOrigin: "center center",
              }}
            />
          </Button>
        </Tooltip>

        <Box
          sx={{
            alignItems: "center",
            bgcolor: "#0756A4",
            boxShadow:
              "0px 4px 4px -1px rgba(12, 12, 13, 0.1), 0px 4px 4px -1px rgba(12, 12, 13, 0.05)",
            borderRadius: "8px",
            flex: "none",
            order: 0,
            alignSelf: "stretch",
            flexGrow: 0,
            "&:hover": {
              bgcolor: "#1565c0",
            },
            width: "fit-content",
            boxSizing: "border-box",
          }}
        >
          <Tooltip
            title="ซูมเข้า"
            placement="right"
            arrow
            slotProps={{
              tooltip: {
                sx: {
                  backgroundColor: "#1565c0",
                  color: "#fff",
                  fontSize: "12px",
                  borderRadius: "8px",
                  boxShadow: "0px 4px 8px rgba(7, 86, 164, 0.3)",
                  padding: "6px 12px",
                },
              },
              arrow: {
                sx: {
                  color: "#1565c0",
                },
              },
            }}
          >
            <Button
              variant="contained"
              onClick={handleZoomIn}
              sx={{
                display: "flex",
                flexDirection: "row",
                justifyContent: "center",
                alignItems: "center",
                padding: "8px",
                width: "36px",
                height: "36px",
                bgcolor: "#0756A4",
                boxShadow:
                  "0px 4px 4px -1px rgba(12, 12, 13, 0.1), 0px 4px 4px -1px rgba(12, 12, 13, 0.05)",
                borderRadius: "8px",
                flex: "none",
                order: 0,
                alignSelf: "stretch",
                flexGrow: 0,
                "&:hover": {
                  bgcolor: "#1565c0",
                },
                minWidth: "unset",
                boxSizing: "border-box",
              }}
            >
              <AddIcon />
            </Button>
          </Tooltip>

          <Tooltip
            title="ซูมออก"
            placement="right"
            arrow
            slotProps={{
              tooltip: {
                sx: {
                  backgroundColor: "#1565c0",
                  color: "#fff",
                  fontSize: "12px",
                  borderRadius: "8px",
                  boxShadow: "0px 4px 8px rgba(7, 86, 164, 0.3)",
                  padding: "6px 12px",
                },
              },
              arrow: {
                sx: {
                  color: "#1565c0",
                },
              },
            }}
          >
            <Button
              variant="contained"
              onClick={handleZoomOut}
              sx={{
                display: "flex",
                flexDirection: "row",
                justifyContent: "center",
                alignItems: "center",
                padding: "8px",
                width: "36px",
                height: "36px",
                bgcolor: "#0756A4",
                boxShadow:
                  "0px 4px 4px -1px rgba(12, 12, 13, 0.1), 0px 4px 4px -1px rgba(12, 12, 13, 0.05)",
                borderRadius: "8px",
                flex: "none",
                order: 0,
                alignSelf: "stretch",
                flexGrow: 0,
                "&:hover": {
                  bgcolor: "#1565c0",
                },
                minWidth: "unset",
                boxSizing: "border-box",
              }}
            >
              <RemoveIcon />
            </Button>
          </Tooltip>
        </Box>

        <Tooltip
          title="ทั้งประเทศ"
          placement="right"
          arrow
          slotProps={{
            tooltip: {
              sx: {
                backgroundColor: "#1565c0",
                color: "#fff",
                fontSize: "12px",
                borderRadius: "8px",
                boxShadow: "0px 4px 8px rgba(7, 86, 164, 0.3)",
                padding: "6px 12px",
              },
            },
            arrow: {
              sx: {
                color: "#1565c0",
              },
            },
          }}
        >
          <Button
            variant="contained"
            onClick={handleZoomTH}
            sx={{
              display: "flex",
              flexDirection: "row",
              justifyContent: "center",
              alignItems: "center",
              padding: "8px",
              width: "36px",
              height: "36px",
              bgcolor: "#0756A4",
              boxShadow:
                "0px 4px 4px -1px rgba(12, 12, 13, 0.1), 0px 4px 4px -1px rgba(12, 12, 13, 0.05)",
              borderRadius: "8px",
              flex: "none",
              order: 0,
              alignSelf: "stretch",
              flexGrow: 0,
              "&:hover": {
                bgcolor: "#1565c0",
              },
              minWidth: "unset",
              boxSizing: "border-box",
            }}
          >
            <HomeRoundedIcon />
          </Button>
        </Tooltip>

        <Tooltip
          title="แผนที่ฐาน"
          placement="right"
          arrow
          slotProps={{
            tooltip: {
              sx: {
                backgroundColor: "#1565c0",
                color: "#fff",
                fontSize: "12px",
                borderRadius: "8px",
                boxShadow: "0px 4px 8px rgba(7, 86, 164, 0.3)",
                padding: "6px 12px",
              },
            },
            arrow: {
              sx: {
                color: "#1565c0",
              },
            },
          }}
        >
          <Button
            variant="contained"
            onClick={handleToggleLayer}
            sx={{
              display: "flex",
              flexDirection: "row",
              justifyContent: "center",
              alignItems: "center",
              padding: "8px",
              width: "36px",
              height: "36px",
              bgcolor: "#0756A4",
              boxShadow:
                "0px 4px 4px -1px rgba(12, 12, 13, 0.1), 0px 4px 4px -1px rgba(12, 12, 13, 0.05)",
              borderRadius: "8px",
              flex: "none",
              order: 0,
              alignSelf: "stretch",
              flexGrow: 0,
              "&:hover": {
                bgcolor: "#1565c0",
              },
              minWidth: "unset",
              boxSizing: "border-box",
            }}
          >
            <MapRoundedIcon />
          </Button>
        </Tooltip>

        {showCard && (
          <Box
            sx={{
              position: "absolute",
              left: "75px",
              transform: "translateY(-50%)",
              width: "max-content",
              bgcolor: "#fff",
              borderRadius: 2,
              boxShadow: "0 2px 8px rgba(0,0,0,0.15)",
              p: 2,
              zIndex: 10,
              textAlign: "center",
              top: "250px",
            }}
          >
            <IconButton
              onClick={() => setShowCard(false)}
              sx={{
                position: "absolute",
                top: 4,
                right: 4,
                padding: "4px",
                color: "#999",
                "&:hover": {
                  color: "#000",
                },
              }}
            >
              <CloseIcon fontSize="small" />
            </IconButton>

            <Typography
              variant="subtitle1"
              gutterBottom
              sx={{ color: "#0756A4", fontWeight: "bold" }}
            >
              แผนที่ฐาน
            </Typography>

            <Box
              sx={{
                display: "grid",
                gridTemplateColumns: "repeat(3, 1fr)",
                gap: "8px",
                alignItems: "flex-start",
              }}
            >
              {Object.entries(basemaps).map(([key, { name, imgUrl }]) => (
                <Button
                  sx={{
                    textTransform: "none",
                    fontSize: "12px",
                    backgroundColor:
                      currentBasemapKey === key ? "#1565c0" : "#F3F3F3",
                    color: currentBasemapKey === key ? "#fff" : "#0756A4",
                    padding: "12px 0px 0px 0px",
                    border: "none",
                    borderRadius: "12px",
                    cursor: "pointer",
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    gap: 1,
                    width: "120px",
                    height: "100px",
                    "&:hover": {
                      backgroundColor: "#8CB5DE",
                      fontWeight: "bold",
                    },
                  }}
                  onClick={() => {
                    onChangeBasemap(key);
                  }}
                >
                  <img
                    src={imgUrl}
                    alt={name}
                    style={{
                      width: 55,
                      height: 55,
                      borderRadius: 8,
                      objectFit: "cover",
                    }}
                  />
                  <span>{name}</span>
                </Button>
              ))}
            </Box>
          </Box>
        )}

        <Tooltip
          title="ตำแหน่งปัจจุบัน"
          placement="right"
          arrow
          slotProps={{
            tooltip: {
              sx: {
                backgroundColor: "#1565c0",
                color: "#fff",
                fontSize: "12px",
                borderRadius: "8px",
                boxShadow: "0px 4px 8px rgba(7, 86, 164, 0.3)",
                padding: "6px 12px",
              },
            },
            arrow: {
              sx: {
                color: "#1565c0",
              },
            },
          }}
        >
          <Button
            variant="contained"
            onClick={handleRecenter}
            sx={{
              display: "flex",
              flexDirection: "row",
              justifyContent: "center",
              alignItems: "center",
              padding: "8px",
              width: "36px",
              height: "36px",
              bgcolor: "#0756A4",
              boxShadow:
                "0px 4px 4px -1px rgba(12, 12, 13, 0.1), 0px 4px 4px -1px rgba(12, 12, 13, 0.05)",
              borderRadius: "8px",
              flex: "none",
              order: 0,
              alignSelf: "stretch",
              flexGrow: 0,
              "&:hover": {
                bgcolor: "#1565c0",
              },
              minWidth: "unset",
              boxSizing: "border-box",
            }}
          >
            <MyLocationIcon />
          </Button>
        </Tooltip>

        <Tooltip
          title="พิมพ์"
          placement="right"
          arrow
          slotProps={{
            tooltip: {
              sx: {
                backgroundColor: "#1565c0",
                color: "#fff",
                fontSize: "12px",
                borderRadius: "8px",
                boxShadow: "0px 4px 8px rgba(7, 86, 164, 0.3)",
                padding: "6px 12px",
              },
            },
            arrow: {
              sx: {
                color: "#1565c0",
              },
            },
          }}
        >
          <Button
            variant="contained"
            onClick={handleOpenExport}
            sx={{
              display: "flex",
              flexDirection: "row",
              justifyContent: "center",
              alignItems: "center",
              padding: "8px",
              width: "36px",
              height: "36px",
              bgcolor: "#0756A4",
              boxShadow:
                "0px 4px 4px -1px rgba(12, 12, 13, 0.1), 0px 4px 4px -1px rgba(12, 12, 13, 0.05)",
              borderRadius: "8px",
              flex: "none",
              order: 0,
              alignSelf: "stretch",
              flexGrow: 0,
              "&:hover": {
                bgcolor: "#1565c0",
              },
              minWidth: "unset",
              boxSizing: "border-box",
            }}
          >
            <LocalPrintshopRoundedIcon />
          </Button>
        </Tooltip>

        <Dialog
          className="confirmExport"
          open={openExport}
          onClose={handleClose}
          maxWidth="sm"
          fullWidth
          sx={{
            textAlign: "center",
            "& .MuiDialog-paper": {
              borderRadius: "15px",
              p: "16px",
            },
          }}
        >
          <Box sx={{ p: "16px", mb: "10px", borderRadius: "6px" }}>
            <DialogTitle
              sx={{
                p: 0,
                color: "#0756A4",
                fontWeight: "bold",
                fontSize: "18px",
              }}
            >
              ยืนยันการส่งออกแผนที่
            </DialogTitle>
            <DialogTitle
              sx={{
                p: 0,
                color: "#212121",
                fontWeight: "semi-bold",
                fontSize: "16px",
              }}
            >
              กรุณาตรวจสอบรายละเอียดให้ถูกต้องก่อนดำเนินการ
            </DialogTitle>
          </Box>
          <DialogContent sx={{ overflowX: "hidden", p: 0 }}>
            <div
              style={{
                width: "100%",
                // height: "auto",
                border: "1px solid #ccc",
                marginBottom: 16,
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
                fontSize: 20,
                color: "#555",
                backgroundColor: "#CBE3FB",
                borderRadius: 8,
              }}
            >
              {previewImage ? (
                <img
                  src={previewImage}
                  alt="แผนที่ตัวอย่าง"
                  style={{
                    maxWidth: "100%",
                    maxHeight: "100%",
                    objectFit: "contain",
                    borderRadius: 8,
                    // margin: "8px"
                  }}
                />
              ) : (
                "ไม่สามารถโหลดภาพตัวอย่างได้"
              )}
            </div>

            {/* <FormControl component="fieldset">
              <FormLabel component="legend">เลือกแนวแผนที่</FormLabel>

              <RadioGroup
                row
                value={orientation}
                onChange={(e) => setOrientation(e.target.value)}
              >
                <FormControlLabel
                  value="portrait"
                  control={<Radio />}
                  label="แนวตั้ง"
                />
                <FormControlLabel
                  value="landscape"
                  control={<Radio />}
                  label="แนวนอน"
                />
              </RadioGroup>

            </FormControl> */}
          </DialogContent>
          <DialogActions sx={{ p: 0 }}>
            <Button onClick={handleClose}>ยกเลิก</Button>
            <Button
              variant="contained"
              onClick={handleExport}
              sx={{
                borderRadius: "50px",
                backgroundColor: "#0756A4",
                "&:hover": {
                  backgroundColor: "#1565c0",
                },
              }}
            >
              ส่งออกแผนที่
            </Button>
          </DialogActions>
        </Dialog>

        <Box sx={{ pt: "8px", display: "flex", gap: "8px" }}>
          {/* ปุ่มหลัก */}
          <Tooltip
            title="เครื่องมือวัด"
            placement="bottom"
            arrow
            slotProps={{
              tooltip: {
                sx: {
                  backgroundColor: "#fff",
                  color: "#1565c0",
                  fontSize: "12px",
                  borderRadius: "8px",
                  boxShadow: "0px 4px 8px rgba(7, 86, 164, 0.3)",
                  padding: "6px 12px",
                  fontWeight: "bold",
                },
              },
              arrow: {
                sx: {
                  color: "#fff",
                },
              },
            }}
          >
            <Button
              onClick={toggleButtons}
              sx={buttonStyle(activeMeasureType === "none")}
            >
              <StraightenRoundedIcon sx={{ color: "#0756A4" }} />
            </Button>
          </Tooltip>

          {showButtons && (
            <Box sx={{ display: "flex", flexDirection: "row", gap: 1 }}>
              <Tooltip
                title="วัดพื้นที่ 3 มิติ"
                placement="top"
                arrow
                slotProps={{
                  tooltip: {
                    sx: {
                      backgroundColor: "#fff",
                      color: "#0756A4",
                      fontSize: "12px",
                      fontWeight: "bold",
                      borderRadius: "8px",
                      boxShadow: "0px 4px 8px rgba(7, 86, 164, 0.3)",
                      padding: "6px 12px",
                    },
                  },
                  arrow: {
                    sx: {
                      color: "#fff",
                    },
                  },
                }}
              >
                <Button
                  sx={{
                    backgroundColor:
                      activeMeasureType === "3D" ? "#0756A4" : "#fff",
                    color: activeMeasureType === "3D" ? "#fff" : "#0756A4",
                    borderRadius: "8px",
                    boxShadow: "0px 2px 4px rgba(0,0,0,0.2)",
                    minWidth: "40px",
                  }}
                  onClick={startAreaMeasurement}
                >
                  <ViewInArRoundedIcon />
                </Button>
              </Tooltip>

              <Tooltip
                title="ระยะทาง"
                placement="top"
                arrow
                slotProps={{
                  tooltip: {
                    sx: {
                      backgroundColor: "#fff",
                      color: "#0756A4",
                      fontSize: "12px",
                      fontWeight: "bold",
                      borderRadius: "8px",
                      boxShadow: "0px 4px 8px rgba(7, 86, 164, 0.3)",
                      padding: "6px 12px",
                    },
                  },
                  arrow: {
                    sx: {
                      color: "#fff",
                    },
                  },
                }}
              >
                <Button
                  sx={{
                    backgroundColor:
                      activeMeasureType === "distance" ? "#0756A4" : "#fff",
                    color:
                      activeMeasureType === "distance" ? "#fff" : "#0756A4",
                    borderRadius: "8px",
                    boxShadow: "0px 2px 4px rgba(0,0,0,0.2)",
                    minWidth: "40px",
                  }}
                  onClick={startDistanceMeasurement}
                >
                  <Distance />
                </Button>
              </Tooltip>

              <Box
                className="custom-widget-container"
                ref={measurementContainerRef}
              >
                {/* Widget จะปรากฏที่นี่ */}
              </Box> 

                 

            </Box>
          )}
        </Box>
      </Box>

      <Box
        sx={{
          bgcolor: "#fff",
          borderRadius: "50px",
          width: "fit-content",
          height: "auto",
          p: "6px 18px",
          position: "absolute",
          bottom: "25px",
          left: "25px",
          zIndex: 1000,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontWeight: "bold",
          boxShadow: "0 0 5px rgba(0,0,0,0.3)",
          userSelect: "none",
          pointerEvents: "auto",
          gap: 1,
        }}
      >
        <Typography
          sx={{
            fontWeight: "regular",
            fontSize: "0.9rem",
            color: "#333",
            whiteSpace: "nowrap",
          }}
        >
          {selectedLatLng
            ? `${selectedLatLng.lat.toFixed(5)}, ${selectedLatLng.lng.toFixed(
                5
              )} Degrees`
            : hoverLatLng
            ? `${hoverLatLng.lat.toFixed(5)}, ${hoverLatLng.lng.toFixed(
                5
              )} Degrees`
            : "Move mouse or right-click to select"}
        </Typography>

        {selectedLatLng && (
          <>
            <Tooltip
              title={copySuccess ? "คัดลอกค่าพิกัดสำเร็จ !" : "คัดลอกค่าพิกัด"}
            >
              <IconButton
                size="small"
                onClick={handleCopyClick}
                aria-label="copy coordinates"
              >
                <ContentCopyIcon fontSize="small" sx={{ color: "#0756A4" }} />
              </IconButton>
            </Tooltip>

            <Tooltip title="ลบตำแหน่งที่สนใจ">
              <IconButton
                size="small"
                onClick={handleClearClick}
                aria-label="clear selection"
              >
                <DeleteOutlineRoundedIcon
                  fontSize="small"
                  sx={{ color: "#E01818" }}
                />
              </IconButton>
            </Tooltip>
          </>
        )}
      </Box>
    </>
  );
};

export default Control3D;
