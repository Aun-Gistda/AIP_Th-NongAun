import React, { useState, useRef, useEffect } from "react";
import { useMap, useMapEvents, Marker, Popup } from "react-leaflet";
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

import "leaflet-draw/dist/leaflet.draw.css";
import L from "leaflet";
import "leaflet-draw";
import * as turf from "@turf/turf";

import "./ControlMap2D.css";
import Writing from "../Other/Writing.jsx";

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

import html2canvas from "html2canvas";

const Control2D = ({ basemaps, currentBasemapKey, onChangeBasemap }) => {
  const map = useMap();
  const [hovered, setHovered] = useState(false);
  const [inputValue, setInputValue] = useState("");

  const [showButtons, setShowButtons] = useState(false);

  //////////////////// หมุน Map ////////////////////

  // const isRightClickRef = useRef(false);
  // const startXRef = useRef(0);
  // const currentAngleRef = useRef(0);

  // useEffect(() => {
  //   const mapContainer = map.getContainer();

  //   const handleContextMenu = (e) => e.preventDefault();

  //   const handleMouseDown = (e) => {
  //     if (e.button === 2) {
  //       isRightClickRef.current = true;
  //       startXRef.current = e.clientX;
  //     }
  //   };

  //   const handleMouseMove = (e) => {
  //     if (isRightClickRef.current) {
  //       const deltaX = e.clientX - startXRef.current;
  //       const angle = currentAngleRef.current + deltaX * 0.3;
  //       mapContainer.style.transform = `rotate(${angle}deg)`;
  //     }
  //   };

  //   const handleMouseUp = () => {
  //     if (isRightClickRef.current) {
  //       // อัปเดตมุมหมุนล่าสุด
  //       const computedStyle = getComputedStyle(map.getContainer());
  //       const match = computedStyle.transform.match(/rotate\((-?\d+(?:\.\d+)?)deg\)/);
  //       if (match) {
  //         currentAngleRef.current = parseFloat(match[1]);
  //       }
  //       isRightClickRef.current = false;
  //     }
  //   };

  //   mapContainer.addEventListener("contextmenu", handleContextMenu);
  //   mapContainer.addEventListener("mousedown", handleMouseDown);
  //   mapContainer.addEventListener("mousemove", handleMouseMove);
  //   mapContainer.addEventListener("mouseup", handleMouseUp);

  //   return () => {
  //     mapContainer.removeEventListener("contextmenu", handleContextMenu);
  //     mapContainer.removeEventListener("mousedown", handleMouseDown);
  //     mapContainer.removeEventListener("mousemove", handleMouseMove);
  //     mapContainer.removeEventListener("mouseup", handleMouseUp);
  //   };
  // }, [map]);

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

  const handleZoomIn = () => map.zoomIn();
  const handleZoomOut = () => map.zoomOut();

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
    const mapElement = document.body;

    if (!mapElement || mapElement.offsetWidth === 0) {
      alert("ไม่พบองค์ประกอบบนหน้าเว็บ หรือ element ไม่มีขนาด");
      return null;
    }
    setIsWriting(true);

    return new Promise((resolve) => {
      setTimeout(() => {
        const elementsToHide = [
          ...document.querySelectorAll(".writing"),
          ...document.querySelectorAll(".Map2D_Control"),
          ...document.querySelectorAll(".MuiBox-root.css-dsjmdx"),
          ...document.querySelectorAll(".MuiBox-root.css-1jrlboq"),
          ...document.querySelectorAll(".leaflet-control-attribution"),
          ...document.querySelectorAll(".leaflet-control"),
        ];
        elementsToHide.forEach((el) => el.classList.add("hide-during-export"));

        html2canvas(mapElement, {
          useCORS: true,
          backgroundColor: null,
          scale: 2,
        })
          .then((canvas) => {
            elementsToHide.forEach((el) =>
              el.classList.remove("hide-during-export")
            );
            setIsWriting(false);
            resolve(canvas.toDataURL("image/jpeg", 0.25));
          })
          .catch((error) => {
            elementsToHide.forEach((el) =>
              el.classList.remove("hide-during-export")
            );
            console.error("html2canvas error:", error);
            setIsWriting(false);
            resolve(null);
          });
      }, 500);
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

  const handleZoomTH = () => map.setView([13.786866274684108, 100.50218586358972], 6);

  const handleRecenter = () => {
    if (!navigator.geolocation) {
      alert("Geolocation is not supported by your browser");
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const lat = position.coords.latitude;
        const lng = position.coords.longitude;

        // เลื่อนแผนที่ไปยังตำแหน่งปัจจุบัน (zoom 10)
        map.setView([lat, lng], 12);

        const blinkingIcon = L.divIcon({
          className: "blinking-marker",
          html: `<div class="blinking-dot"></div>`,
          iconSize: [20, 20],
          iconAnchor: [10, 10],
        });

        const marker = L.marker([lat, lng], { icon: blinkingIcon }).addTo(map);

        const popup = L.popup({
          offset: [0, -8],
          closeButton: false,
          autoClose: true,
          closeOnClick: false,
        }).setContent("ตำแหน่งผู้ใช้งาน คลิกเพื่อลบ Marker");

        // HOVER MARKER
        marker.on("mouseover", () => {
          marker.bindPopup(popup).openPopup();
          map.panTo(marker.getLatLng());
        });

        marker.on("mouseout", () => {
          marker.closePopup();
        });

        // คลิกที่ marker เพื่อลบ
        marker.on("click", () => {
          map.removeLayer(marker);
          alert("ลบ Marker ออกแล้ว");
        });
      },
      (error) => {
        alert("Unable to retrieve your location");
        console.error(error);
      }
    );
  };

  // สร้าง Leaflet divIcon จาก React MUI Icon
  const createMuiIconMarker = () => {
    const htmlString = ReactDOMServer.renderToString(
      <LocationOnIcon style={{ color: "red", fontSize: 40 }} />
    );

    return L.divIcon({
      html: htmlString,
      className: "", // ลบ class default ของ leaflet divIcon
      iconSize: [40, 40],
      iconAnchor: [20, 40], // กึ่งกลางล่าง
    });
  };

  const selectedIcon = createMuiIconMarker();

  const [hoverLatLng, setHoverLatLng] = useState(null);
  const [selectedLatLng, setSelectedLatLng] = useState(null);
  const [copySuccess, setCopySuccess] = useState(false);

  useMapEvents({
    mousemove(e) {
      if (!selectedLatLng) {
        setHoverLatLng(e.latlng);
      }
    },
    contextmenu(e) {
      e.originalEvent.preventDefault();
      setSelectedLatLng(e.latlng);
      setCopySuccess(false);
    },
  });

  const handleCopyClick = () => {
    if (!selectedLatLng) return;

    const text = `${selectedLatLng.lat.toFixed(
      5
    )}, ${selectedLatLng.lng.toFixed(5)}`;
    navigator.clipboard
      .writeText(text)
      .then(() => {
        setCopySuccess(true);
      })
      .catch(() => {
        setCopySuccess(false);
      });
  };

  const handleClearClick = () => {
    setSelectedLatLng(null);
    setCopySuccess(false);
  };

  // Measurement States
  const [isMeasuring, setIsMeasuring] = useState(false);
  // const [showButtons, setShowButtons] = useState(false);
  const [activeMeasureType, setActiveMeasureType] = useState(null);
  const [measurement, setMeasurement] = useState(null);
  const [unit, setUnit] = useState("");

  // Refs
  const drawnItemsRef = useRef(null);
  const drawerRef = useRef(null);

  // Unit configurations
  const unitsByType = {
    line: [
      "km", // kilometers
      "m", // meters
      "mm", // millimeters
      "cm", // centimeters
      "dm", // decimeters

      "inch", // inches
      "ft", // feet
      "yd", // yards
      "mile", // miles (statute)
      "nmi", // nautical miles
      "ft_us", // feet (US survey foot)
    ],
    polygon: [
      "sq.m",

      "sq.mm",
      "sq.cm",
      "sq.dm",

      "sq.km",
      "are",
      "ha",
      "sq.inch",
      "sq.ft",
      "sq.yd",
      "sq.mile",
      "sq.nmi",
      "sq.ft_us",
      "acre",
    ],
    circle: [
      "sq.m",
      "sq.mm",
      "sq.cm",
      "sq.dm",

      "sq.km",
      "are",
      "ha",
      "sq.inch",
      "sq.ft",
      "sq.yd",
      "sq.mile",
      "sq.nmi",
      "sq.ft_us",
      "acre",
    ],
  };

  // Conversion function (value is always base unit: meters for line, sq.m for polygon/circle)
  const convertValue = (value, type, unit) => {
    if (!value) return 0;

    switch (type) {
      case "line":
        switch (unit) {
          case "mm":
            return value * 1000;
          case "cm":
            return value * 100;
          case "dm":
            return value * 10;
          case "m":
            return value;
          case "km":
            return value / 1000;
          case "inch":
            return value * 39.3701;
          case "ft":
            return value * 3.28084;
          case "yd":
            return value * 1.09361;
          case "mile":
            return value * 0.000621371;
          case "nmi":
            return value * 0.000539957;
          case "ft_us":
            return value * 3.280833333;
          default:
            return value;
        }

      case "polygon":
      case "circle":
        switch (unit) {
          case "sq.mm":
            return value * 1_000_000;
          case "sq.cm":
            return value * 10_000;
          case "sq.dm":
            return value * 100;
          case "sq.m":
            return value;
          case "sq.km":
            return value / 1_000_000;
          case "are":
            return value / 100;
          case "ha":
            return value / 10_000;
          case "sq.inch":
            return value * 1550.0031;
          case "sq.ft":
            return value * 10.7639;
          case "sq.yd":
            return value * 1.19599;
          case "sq.mile":
            return value * 3.861e-7;
          case "sq.nmi":
            return value * 2.909e-7;
          case "sq.ft_us":
            return value * 10.76391041671;
          case "acre":
            return value / 4046.86;
          default:
            return value;
        }

      default:
        return value;
    }
  };

  // Clear existing drawings
  const clearExistingDraw = () => {
    if (drawnItemsRef.current) {
      drawnItemsRef.current.clearLayers();
    }

    // ปิด drawer ที่กำลังใช้งานอยู่
    if (drawerRef.current) {
      drawerRef.current.disable();
      drawerRef.current = null;
    }

    // รีเซ็ตค่าต่างๆ
    setMeasurement(null);
    setUnit("");
    setActiveMeasureType(null);
  };

  // Main toggle function
  const toggleButtons = () => {
    if (isMeasuring) {
      // ถ้ากำลังวัดอยู่ ให้หยุดการวัด
      setIsMeasuring(false);
      setShowButtons(false);
      clearExistingDraw();
    } else {
      // ถ้ายังไม่ได้วัด ให้เริ่มวัด
      setShowButtons(!showButtons);
    }
  };

  // Start drawing function
  const startDraw = (type) => {
    if (!map) return;
    // เคลียร์การวัดเก่าทั้งหมด
    clearExistingDraw();
    // สร้าง FeatureGroup ถ้ายังไม่มี
    if (!drawnItemsRef.current) {
      drawnItemsRef.current = new L.FeatureGroup();
      map.addLayer(drawnItemsRef.current);
    }
    // สร้าง drawer ตาม type
    let drawer = null;
    switch (type) {
      case "line":
        drawer = new L.Draw.Polyline(map);
        break;
      case "polygon":
        drawer = new L.Draw.Polygon(map);
        break;
      case "circle":
        drawer = new L.Draw.Circle(map);
        break;
      default:
        console.warn(`Unknown draw type: ${type}`);
        return;
    }
    // เก็บ reference และเปิดใช้งาน drawer
    drawerRef.current = drawer;
    drawer.enable();
    // ตั้งค่า state
    setIsMeasuring(true);
    setActiveMeasureType(type);

    // ลบ event listener เก่าออก
    map.off(L.Draw.Event.CREATED);
    // เพิ่ม event listener ใหม่
    map.once(L.Draw.Event.CREATED, (e) => {
      const { layer, layerType } = e;
      drawnItemsRef.current.addLayer(layer);
      let value = 0;
      let measurementType = type;
      let defaultUnit = "";
      let centroid = null;

      // คำนวณค่าตาม type และหาจุดกลาง
      if (layerType === "polyline") {
        const coords = layer
          .getLatLngs()
          .map((latlng) => [latlng.lng, latlng.lat]);
        const line = turf.lineString(coords);
        value = turf.length(line, { units: "kilometers" });
        measurementType = "line";
        defaultUnit = "km";

        // หาจุดกลางของเส้น
        const midpoint = turf.midpoint(
          turf.point(coords[0]),
          turf.point(coords[coords.length - 1])
        );
        centroid = midpoint.geometry.coordinates;
      } else if (layerType === "polygon") {
        const coords = layer
          .getLatLngs()[0]
          .map((latlng) => [latlng.lng, latlng.lat]);
        coords.push(coords[0]); // ปิด polygon
        const polygon = turf.polygon([coords]);
        value = turf.area(polygon);
        measurementType = "polygon";
        defaultUnit = "sq.m";

        // หาจุดกลางของรูปหลายเหลี่ยม
        const polygonCentroid = turf.centroid(polygon);
        centroid = polygonCentroid.geometry.coordinates;
      } else if (layerType === "circle") {
        const radius = layer.getRadius();
        value = Math.PI * radius * radius;
        measurementType = "circle";
        defaultUnit = "sq.m";

        // หาจุดกลางของวงกลม
        const center = layer.getLatLng();
        centroid = [center.lng, center.lat];
      }

      // สร้าง marker แสดงผลลัพธ์การวัดกลางวัตถุ
      // if (centroid) {
      //   const displayValue = convertValue(
      //     value,
      //     measurementType,
      //     defaultUnit
      //   ).toFixed(2);
      //   const labelText = `${displayValue} ${defaultUnit}`;

      //   const marker = L.marker([centroid[1], centroid[0]], {
      //     icon: L.divIcon({
      //       className: "measurement-label",
      //       html: `<div style="
      //         background: rgba(255, 255, 255, 0.95);
      //         border: 2px solid #3388ff;
      //         border-radius: 8px;
      //         padding: 6px 12px;
      //         font-size: 14px;
      //         font-weight: bold;
      //         color: #333;
      //         text-align: center;
      //         box-shadow: 0 3px 8px rgba(0,0,0,0.3);
      //         white-space: nowrap;
      //         min-width: 60px;
      //       ">${labelText}</div>`,
      //       iconSize: [null, null],
      //       iconAnchor: [0, 0],
      //     }),
      //   });

      //   drawnItemsRef.current.addLayer(marker);
      //   // เชื่อมโยง marker กับ layer
      //   layer._measurementMarker = marker;
      // }

      // อัพเดท state
      setMeasurement({ type: measurementType, value });
      setUnit(defaultUnit);

      // ปิด drawer หลังวาดเสร็จ
      if (drawerRef.current) {
        drawerRef.current.disable();
        drawerRef.current = null;
      }
    });

    // เพิ่มการจัดการเมื่อลบ layer
    map.on(L.Draw.Event.DELETED, (e) => {
      const layers = e.layers;
      layers.eachLayer((layer) => {
        // ลบ marker ที่เกี่ยวข้องด้วย
        if (layer._measurementMarker) {
          drawnItemsRef.current.removeLayer(layer._measurementMarker);
        }
      });
    });

    // เพิ่มการจัดการเมื่อแก้ไข layer
    map.on(L.Draw.Event.EDITED, (e) => {
      const layers = e.layers;
      layers.eachLayer((layer) => {
        // ลบ marker เก่า
        if (layer._measurementMarker) {
          drawnItemsRef.current.removeLayer(layer._measurementMarker);
        }

        // คำนวณใหม่และสร้าง marker ใหม่
        let value = 0;
        let measurementType = "";
        let centroid = null;

        if (layer instanceof L.Polyline && !(layer instanceof L.Polygon)) {
          // Polyline
          const coords = layer
            .getLatLngs()
            .map((latlng) => [latlng.lng, latlng.lat]);
          const line = turf.lineString(coords);
          value = turf.length(line, { units: "kilometers" });
          measurementType = "line";
          const midpoint = turf.midpoint(
            turf.point(coords[0]),
            turf.point(coords[coords.length - 1])
          );
          centroid = midpoint.geometry.coordinates;
        } else if (layer instanceof L.Polygon) {
          // Polygon
          const coords = layer
            .getLatLngs()[0]
            .map((latlng) => [latlng.lng, latlng.lat]);
          coords.push(coords[0]);
          const polygon = turf.polygon([coords]);
          value = turf.area(polygon);
          measurementType = "polygon";
          const polygonCentroid = turf.centroid(polygon);
          centroid = polygonCentroid.geometry.coordinates;
        } else if (layer instanceof L.Circle) {
          // Circle
          const radius = layer.getRadius();
          value = Math.PI * radius * radius;
          measurementType = "circle";
          const center = layer.getLatLng();
          centroid = [center.lng, center.lat];
        }

        // สร้าง marker ใหม่
        if (centroid) {
          const currentUnit =
            unit || (measurementType === "line" ? "km" : "sq.m");
          const displayValue = convertValue(
            value,
            measurementType,
            currentUnit
          ).toFixed(2);
          const labelText = `${displayValue} ${currentUnit}`;

          const marker = L.marker([centroid[1], centroid[0]], {
            icon: L.divIcon({
              className: "measurement-label",
              html: `<div style="
                background: rgba(255, 255, 255, 0.95);
                border: 2px solid #3388ff;
                border-radius: 8px;
                padding: 6px 12px;
                font-size: 14px;
                font-weight: bold;
                color: #333;
                text-align: center;
                box-shadow: 0 3px 8px rgba(0,0,0,0.3);
                white-space: nowrap;
                min-width: 60px;
              ">${labelText}</div>`,
              iconSize: [null, null],
              iconAnchor: [0, 0],
            }),
          });

          drawnItemsRef.current.addLayer(marker);
          layer._measurementMarker = marker;
        }

        // อัพเดท state ด้วย
        setMeasurement({ type: measurementType, value });
      });
    });
  };

  return (
    <>
      {isWriting && <Writing />}

      <Box
        className="Map2D_Control"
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
                3D
              </Typography>
            </Button>
          </Tooltip>
        </Box>

        {/* <Tooltip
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
          <NavigationRoundedIcon />
        </Button>
      </Tooltip> */}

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
                  onClick={() => onChangeBasemap(key)}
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

          {/* ปุ่มขวา */}
          {showButtons && (
            <Box sx={{ display: "flex", flexDirection: "row", gap: 1 }}>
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
                  sx={buttonStyle(activeMeasureType === "line")}
                  onClick={() => startDraw("line")}
                >
                  <Distance
                    sx={{
                      color: activeMeasureType === "line" ? "#fff" : "#0756A4",
                    }}
                  />
                </Button>
              </Tooltip>

              <Tooltip
                title="รูปทรง"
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
                  sx={buttonStyle(activeMeasureType === "polygon")}
                  onClick={() => startDraw("polygon")}
                >
                  <RoundedCornerRoundedIcon
                    sx={{
                      color:
                        activeMeasureType === "polygon" ? "#fff" : "#0756A4",
                    }}
                  />
                </Button>
              </Tooltip>

              <Tooltip
                title="ทรงกลม"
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
                  sx={buttonStyle(activeMeasureType === "circle")}
                  onClick={() => startDraw("circle")}
                >
                  <RadioButtonUncheckedRoundedIcon
                    sx={{
                      color:
                        activeMeasureType === "circle" ? "#fff" : "#0756A4",
                    }}
                  />
                </Button>
              </Tooltip>

              <Tooltip
                title="วัดพื้นที่อีกครั้ง"
                placement="top"
                arrow
                slotProps={{
                  tooltip: {
                    sx: {
                      backgroundColor: "#fff",
                      color: "#5A5A5A",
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
                  sx={buttonStyle(activeMeasureType === "none")}
                  onClick={clearExistingDraw}
                >
                  <RefreshRoundedIcon
                    sx={{
                      color:
                        activeMeasureType === "none" ? "#5A5A5A" : "#5A5A5A",
                    }}
                  />
                </Button>
              </Tooltip>
            </Box>
          )}

          {/* กล่องแสดงผลลัพธ์การวัด */}
          {measurement && (
            <Box
              sx={{
                bgcolor: "#fff",
                boxShadow: "0 4px 10px rgba(0,0,0,0.15)",
                borderRadius: "12px",
                padding: "16px 20px",
                zIndex: 999,
                minWidth: "240px",
                display: "flex",
                flexDirection: "column",
                gap: 2,
              }}
            >
              <Typography sx={{ fontWeight: "bold", color: "#0756A4" }}>
                หน่วย (Unit)
              </Typography>

              <FormControl fullWidth size="small">
                <Select
                  value={unit || (unitsByType[measurement.type]?.[0] ?? "")}
                  onChange={(e) => setUnit(e.target.value)}
                  sx={{ mb: 1 }}
                  MenuProps={{
                    PaperProps: {
                      style: {
                        maxHeight: 200,
                      },
                    },
                  }}
                >
                  {unitsByType[measurement.type]?.map((u) => (
                    <MenuItem key={u} value={u}>
                      {u}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>

              <Typography sx={{ fontWeight: "bold", color: "#333" }}>
                {measurement.type === "line" ? "ระยะทาง" : "พื้นที่"} :{" "}
                <Typography sx={{ color: "#0756A4" }}>
                  {convertValue(
                    measurement.value,
                    measurement.type,
                    unit || unitsByType[measurement.type]?.[0]
                  ).toLocaleString(undefined, {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  })}{" "}
                  {unit || unitsByType[measurement.type]?.[0]}
                </Typography>
              </Typography>

              <Button
                onClick={clearExistingDraw}
                sx={{
                  mt: 1,
                  fontWeight: "bold",
                  backgroundColor: "#0756A4",
                  color: "#fff",
                  borderRadius: "25px",
                }}
              >
                วัดพื้นที่อีกครั้ง
              </Button>
            </Box>
          )}
        </Box>
      </Box>

      {selectedLatLng && (
        <Marker position={selectedLatLng} icon={selectedIcon}>
          <Popup offset={[0, -30]} closeButton={true} autoPan={true}>
            <Box
              sx={{
                minWidth: { xs: 100, sm: 150 },
                textAlign: "start",
              }}
            >
              <span
                variant="subtitle1"
                style={{
                  color: "#0756A4",
                  fontWeight: "bold",
                  fontSize: { xs: "1rem", sm: "1.1rem" },
                }}
              >
                ตำแหน่งที่สนใจ
              </span>
              <br />

              <span
                variant="body2"
                style={{
                  fontSize: { xs: "0.85rem", sm: "0.95rem" },
                  color: "#333",
                  lineHeight: 1.3,
                }}
              >
                Lat: {selectedLatLng.lat.toFixed(5)} Lon:{" "}
                {selectedLatLng.lng.toFixed(5)}
              </span>
            </Box>
          </Popup>
        </Marker>
      )}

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
            fontWeight: "refular",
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

export default Control2D;
