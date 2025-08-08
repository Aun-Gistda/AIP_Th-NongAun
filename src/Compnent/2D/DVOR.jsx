import {
  Box,
  Autocomplete,
  TextField,
  Button,
  Typography,
} from "@mui/material";
import { AnimatePresence, motion } from "framer-motion";
import { useState, useEffect, useRef } from "react";
import ClearIcon from "@mui/icons-material/Clear";
import SearchIcon from "@mui/icons-material/Search";
import AirplanemodeActiveRoundedIcon from "@mui/icons-material/AirplanemodeActiveRounded";
import { useMap } from "react-leaflet";
import L from "leaflet";

export default function DVORPanel({ isActive }) {
  const [isVisible, setIsVisible] = useState(false);
  const [province, setProvince] = useState("");
  const [searchTerm, setSearchTerm] = useState("");

  const [dvorList, setDvorList] = useState([]);
  const [dvorStates, setDvorStates] = useState({});

  const map = useMap();

  // ref เก็บเลเยอร์ markers และ lines
  const layersRef = useRef({ markers: {}, atsLines: {} });

  // สีวนลูป
  const colors = [
    "#e74c3c",
    "#3498db",
    "#2ecc71",
    "#f39c12",
    "#9b59b6",
    "#1abc9c",
    "#34495e",
    "#e67e22",
  ];

  useEffect(() => {
    fetch("http://172.27.172.27:3000/ats?closed=")
      .then((res) => res.json())
      .then((data) => {
        const points = [];
        const pointNames = new Set();

        data.forEach((item, index) => {
          if (!pointNames.has(item.name)) {
            points.push({
              id: points.length + 1,
              label: item.name,
              name: item.name,
              province: item.province || "",
              code: item.code || "",
              geom: item.geom,
              ATS: item.ATS || [],
              color: colors[index % colors.length],
            });
            pointNames.add(item.name);
          }
        });

        setDvorList(points);

        const initialStates = {};
        points.forEach((p) => {
          initialStates[p.id] = true; // เปิดทั้งหมดเริ่มต้น
        });
        setDvorStates(initialStates);
      });
  }, []);

  // ฟังก์ชันแปลง POINT WKT เป็น [lat, lng]
  const parsePointGeom = (geom) => {
    const match = geom.match(/POINT\s*\(\s*([\d.-]+)\s+([\d.-]+)\s*\)/);
    if (!match) return null;
    return [parseFloat(match[2]), parseFloat(match[1])];
  };

  // ฟังก์ชันแปลง MULTILINESTRING WKT เป็น array ของ array [lat,lng]
  const parseMultiLineGeom = (wkt) => {
    const lines = [];
    const regex = /\(\s*((?:[\d.-]+\s+[\d.-]+(?:\s*,\s*)?)+)\s*\)/g;
    let match;
    while ((match = regex.exec(wkt)) !== null) {
      const coordsStr = match[1];
      const coords = coordsStr.split(",").map((coord) => {
        const [lng, lat] = coord.trim().split(/\s+/).map(parseFloat);
        return [lat, lng];
      });
      if (coords.length > 1) lines.push(coords);
    }
    return lines;
  };

  // อัพเดตเลเยอร์บนแผนที่ตาม dvorList และ dvorStates
 useEffect(() => {
   if (!map) return;

   // สร้าง pane สำหรับ line ถ้ายังไม่มี
   if (!map.getPane("linePane")) {
     map.createPane("linePane");
     map.getPane("linePane").style.zIndex = 350; // ต่ำกว่า markerPane ที่ประมาณ 600
   }

   // ลบเลเยอร์เก่าทั้งหมดก่อน
   Object.values(layersRef.current.markers).forEach((m) => map.removeLayer(m));
   Object.values(layersRef.current.atsLines)
     .flat()
     .forEach((line) => map.removeLayer(line));

   layersRef.current = { markers: {}, atsLines: {} };

   dvorList.forEach((point) => {
     const coords = parsePointGeom(point.geom);
     if (!coords) return;

     // สร้าง ATS lines ก่อน
     const lines = [];
     (point.ATS || []).forEach((ats) => {
       if (ats.geom && ats.geom.includes("MULTILINESTRING")) {
         const coordsArr = parseMultiLineGeom(ats.geom);
         coordsArr.forEach((lineCoords) => {
           const polyline = L.polyline(lineCoords, {
             color: point.color,
             weight: 3,
             opacity: 0.8,
             dashArray: "5,5",
             pane: "linePane", // กำหนด pane ที่สร้างไว้
           });

           if (dvorStates[point.id]) polyline.addTo(map);
           lines.push(polyline);
         });
       }
     });

     layersRef.current.atsLines[point.name] = lines;

     // สร้าง marker หลังจาก polyline
     const marker = L.circleMarker(coords, {
       radius: 8,
       fillColor: point.color,
       color: "#fff",
       weight: 2,
       opacity: 1,
       fillOpacity: 0.8,
     });

     // สร้าง popup แสดง ATS info
     const atsInfo = (point.ATS || [])
       .map(
         (ats) => `
        <div style="margin:5px 0; padding:5px; background:#f0f0f0; border-radius:3px;">
          <strong>${ats.ATS}</strong><br/>
          📡 ${ats.reporting}<br/>
          📏 ${parseFloat(ats.Dist_NM).toFixed(1)} NM
        </div>`
       )
       .join("");

     marker.bindPopup(`
      <div style="min-width:200px; max-height: 300px; overflow-y: auto;">
        <h4 style="margin:0 0 10px 0; color:${point.color};">📍 ${
       point.name
     }</h4>

        <div style="margin:5px 0;"><strong>พิกัด:</strong> ${coords[0].toFixed(
          6
        )}, ${coords[1].toFixed(6)}</div>

        <div style="margin-top: 15px; text-align: center;">
          <button id="close-btn-${
            point.id
          }" style="padding: 6px 12px; background-color: #e74c3c; color: white; border: none; border-radius: 4px; cursor: pointer;">
            ปิด ${point.name}
          </button>
        </div>

        <div style="margin:10px 0;"><strong>ATS Systems (${
          point.ATS.length
        }):</strong></div>
        ${atsInfo || "ไม่มีข้อมูล ATS"}
      </div>
    `);

     // ผูก event กับปุ่มหลังจาก popup แสดง
     marker.on("popupopen", () => {
       const btn = document.getElementById(`close-btn-${point.id}`);
       if (btn) {
         btn.addEventListener("click", () => {
           toggleDvor(point.id);
         });
       }
     });

     // เพิ่ม marker ถ้า active
     if (dvorStates[point.id]) marker.addTo(map);
     layersRef.current.markers[point.name] = marker;
   });
 }, [dvorList, dvorStates, map]);



  // toggle เปิด/ปิดจุดและเส้นพร้อมกัน
  const toggleDvor = (id) => {
    setDvorStates((prev) => {
      const newState = { ...prev, [id]: !prev[id] };

      // อัพเดตแผนที่สำหรับสถานีนั้น ๆ
      const point = dvorList.find((p) => p.id === id);
      if (!point) return newState;

      const marker = layersRef.current.markers[point.name];
      if (marker) {
        if (newState[id]) marker.addTo(map);
        else map.removeLayer(marker);
      }

      const lines = layersRef.current.atsLines[point.name] || [];
      lines.forEach((line) => {
        if (newState[id]) line.addTo(map);
        else map.removeLayer(line);
      });

      return newState;
    });
  };

  // ตัวกรองตาม province และ searchTerm (ไม่สนใจ active)
  const filteredDVORs = dvorList.filter((item) => {
    const matchesProvince = province === "" || item.province === province;
    const matchesSearch =
      searchTerm === "" ||
      (item.code && item.code.toLowerCase() === searchTerm.toLowerCase());
    return matchesProvince && matchesSearch;
  });

  // นับเฉพาะสถานีที่ active ใน filteredDVORs
  const activeCount = filteredDVORs.reduce(
    (count, item) => count + (dvorStates[item.id] ? 1 : 0),
    0
  );

  const handleShowAll = () => {
    const allTrue = {};
    dvorList.forEach((d) => (allTrue[d.id] = true));
    setDvorStates(allTrue);
    setProvince("");
  };

  const handleClearAll = () => {
    const allFalse = {};
    dvorList.forEach((d) => (allFalse[d.id] = false));
    setDvorStates(allFalse);
    setProvince("");
  };

  useEffect(() => {
    console.log("ID4 Active ? ===> ", isActive);

    if (isActive === false) {
      handleClearAll();
    } else {
      handleShowAll();
    }
  }, [isActive]);


  const provinceOptions = [
    ...new Set(dvorList.map((item) => item.province).filter(Boolean)),
  ];

  const airportCodes = [
    ...new Set(dvorList.map((item) => item.code).filter(Boolean)),
  ];

  return (
    <Box
      sx={{
        fontFamily: "Noto Sans Thai, sans-serif",
        position: "fixed",
        bottom: 20,
        left: "50%",
        transform: "translateX(-50%)",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        zIndex: 1300,
        px: 2,
      }}
    >
      <AnimatePresence>
        {isVisible && (
          <Box
            key="dvor-box"
            component={motion.div}
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{
              opacity: 1,
              y: 0,
              scale: 1,
              transition: { type: "spring", stiffness: 300, damping: 20 },
            }}
            exit={{ opacity: 0, y: 10, scale: 0.95 }}
            transition={{ duration: 0.2 }}
            sx={{
              width: "max-content",
              backgroundColor: "#ffffff",
              borderRadius: "25px",
              mb: 1.5,
              boxShadow: 3,
            }}
          >
            {/* Header */}
            <Box
              sx={{
                display: "flex",
                flexDirection: { xs: "column", sm: "row" },
                gap: 2,
                p: 2,
              }}
            >
              {/* Province Filter */}
              <Autocomplete
                options={provinceOptions}
                value={province}
                onChange={(e, newValue) => setProvince(newValue || "")}
                fullWidth
                clearOnEscape
                autoHighlight
                clearIcon={<ClearIcon fontSize="small" />}
                disableClearable={false}
                renderInput={(params) => (
                  <TextField
                    {...params}
                    placeholder="เลือกจังหวัด"
                    variant="standard"
                    InputProps={{
                      ...params.InputProps,
                      disableUnderline: true,
                      sx: { fontFamily: "Noto Sans Thai, sans-serif", py: 0.5 },
                    }}
                    sx={{
                      fontFamily: "Noto Sans Thai, sans-serif",
                      "& input": { py: 0.5 },
                    }}
                  />
                )}
                sx={{
                  width: 240,
                  flexShrink: 0,
                  border: "1px solid #0070C0",
                  borderRadius: 10,
                  px: 2,
                  py: 0.5,
                  backgroundColor: "#fff",
                }}
              />

              {/* Search */}
              <Box
                sx={{
                  display: "flex",
                  alignItems: "center",
                  border: "1px solid #0070C0",
                  borderRadius: "50px",
                  px: 2,
                  py: 0.5,
                  width: 300,
                  backgroundColor: "#fff",
                }}
              >
                <SearchIcon sx={{ color: "#0070C0", mr: 1 }} />
                <Autocomplete
                  options={airportCodes}
                  value={searchTerm}
                  onChange={(e, newValue) => setSearchTerm(newValue || "")}
                  clearOnEscape
                  autoHighlight
                  freeSolo
                  renderInput={(params) => (
                    <TextField
                      {...params}
                      placeholder="ค้นหาสนามบิน เช่น DMK"
                      variant="standard"
                      InputProps={{
                        ...params.InputProps,
                        disableUnderline: true,
                        sx: {
                          fontFamily: "Noto Sans Thai, sans-serif",
                          py: 0.5,
                        },
                      }}
                      sx={{
                        fontFamily: "Noto Sans Thai, sans-serif",
                        "& input": { py: 0.5 },
                      }}
                    />
                  )}
                  sx={{ flex: 1 }}
                />
              </Box>

              <Box sx={{ ml: "auto", alignSelf: "center" }}>
                <Typography
                  variant="body2"
                  sx={{ fontFamily: "Noto Sans Thai, sans-serif" }}
                >
                  ผลลัพธ์: {activeCount} | {dvorList.length}
                </Typography>
              </Box>
            </Box>

            {/* DVOR Grid */}
            <Box
              sx={{ backgroundColor: "#F5F5F7", py: 4, px: 2, minHeight: 220 }}
            >
              <Box
                sx={{
                  display: "grid",
                  gridTemplateColumns: {
                    xs: "repeat(5, 1fr)",
                    sm: "repeat(5, 1fr)",
                    md: "repeat(5, 1fr)",
                  },
                  gap: 1,
                }}
              >
                {filteredDVORs.map((item) => {
                  const isActive = dvorStates[item.id];
                  return (
                    <Box
                      key={item.id}
                      sx={{ display: "flex", flexDirection: "column" }}
                    >
                      <Button
                        fullWidth
                        variant="contained"
                        onClick={() => toggleDvor(item.id)}
                        sx={{
                          borderRadius: 5,
                          backgroundColor: isActive ? "#0057B8" : "#e0e0e0",
                          color: isActive ? "#fff" : "#555",
                          fontWeight: 500,
                          fontSize: "0.875rem",
                          boxShadow: "none",
                          height: "100%",
                        }}
                      >
                        {item.label}
                      </Button>
                    </Box>
                  );
                })}
              </Box>
            </Box>

            {/* Footer */}
            <Box
              sx={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                p: 2,
              }}
            >
              <Typography fontWeight={600} color="#0756A4">
                Doppler VHF Omnidirectional Range (DVOR)
              </Typography>
              <Box sx={{ display: "flex", gap: 2 }}>
                <Button
                  variant="text"
                  onClick={handleClearAll}
                  sx={{ fontFamily: "Noto Sans Thai, sans-serif" }}
                >
                  ปิดทั้งหมด
                </Button>
                <Button
                  variant="text"
                  onClick={handleShowAll}
                  sx={{ fontFamily: "Noto Sans Thai, sans-serif" }}
                >
                  แสดงทั้งหมด
                </Button>
              </Box>
            </Box>
          </Box>
        )}
      </AnimatePresence>

      {/* Toggle Button */}
      <Button
        component={motion.button}
        whileTap={{ scale: 0.97 }}
        onClick={() => setIsVisible(!isVisible)}
        sx={{
          backgroundColor: "#ffffff",
          borderRadius: "20px",
          px: 3,
          py: 1,
          color: "#0756A4",
          fontWeight: 600,
          textTransform: "none",
          boxShadow: 1,
          display: "flex",
          alignItems: "center",
        }}
      >
        <AirplanemodeActiveRoundedIcon
          fontSize="small"
          sx={{ mr: 1, color: "#0756A4" }}
        />
        DVOR
      </Button>
    </Box>
  );
}
