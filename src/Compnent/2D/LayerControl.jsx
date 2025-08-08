import React, { useState } from "react";
import { Box, IconButton, Typography, Stack, Button, Dialog, DialogTitle, DialogContent} from "@mui/material";

import LayerData from "./LayerData";


import FindAnAirport from "./FindAnAirport"
import ImportData from "./ImportData";
import DeleteOutlineRoundedIcon from "@mui/icons-material/DeleteOutlineRounded";
import FormatListBulletedRoundedIcon from "@mui/icons-material/FormatListBulletedRounded";
import ChevronLeftRoundedIcon from "@mui/icons-material/ChevronLeftRounded";
import ChevronRightRoundedIcon from "@mui/icons-material/ChevronRightRounded";
import AppsRoundedIcon from "@mui/icons-material/AppsRounded";
import AccountCircleRoundedIcon from "@mui/icons-material/AccountCircleRounded";
import SearchIcon from "@mui/icons-material/Search";


import LegendPopup from "../LegendPopup"

import { useLegends } from "../2D/LegendsContext2D";

import { useMap } from "react-leaflet";
import "esri-leaflet";

function LayerControl() {
  

  const { activeLegends, setActiveLegends } = useLegends();
  
  const [openLegend, setOpenLegend] = useState(false);

  const map = useMap();

  const clearAllLayers = () => {
    if (!map) return;

    // เคลียร์ของ main component เอง
    map.eachLayer((layer) => {
      if (!(layer instanceof L.TileLayer)) {
        map.removeLayer(layer);
      }
    });
    setActiveLegends([]);

    // ส่งสัญญาณให้ทุก component ลูกเคลียร์ตัวเอง
    window.dispatchEvent(new CustomEvent("clearAllLayers"));
  };



  const handleOpenLegend = () => {
    setOpenLegend(true);
  };

  const handleCloseLegend = () => {
    setOpenLegend(false);
  };

  const [open, setOpen] = useState(false); // สำหรับเลเยอร์พาเนล
  const [selected, setSelected] = useState("ชั้นข้อมูล");

  const togglePanel = () => {
    setOpen(!open);
  };

  const handleSelect = (buttonName) => {
    setSelected(buttonName);
  };

  const panelWidth = "30vw";
  const panelMaxWidthPx = 460;

  return (
    <>
      {/* ปุ่มเปิด/ปิด */}
      <Box
        sx={{
          position: "fixed",
          top: "50%",
          right: open ? `min(30vw, ${panelMaxWidthPx}px)` : 0,
          transform: "translateY(-50%)",
          backgroundColor: "#ffffff",
          border: "1px solid #ccc",
          borderLeft: open ? "1px solid #ccc" : "none",
          borderRadius: "10px 0 0 10px",
          transition: "right 0.3s ease-in-out",
        }}
      >
        <IconButton onClick={togglePanel}>
          {open ? (
            <ChevronRightRoundedIcon sx={{ color: "#0756A4" }} />
          ) : (
            <ChevronLeftRoundedIcon sx={{ color: "#0756A4" }} />
          )}
        </IconButton>
      </Box>

      {/* แผงควบคุม Layer */}
      <Box
        sx={{
          height: "100vh",
          backgroundColor: "#ffffff",
          width: panelWidth,
          maxWidth: `${panelMaxWidthPx}px`,
          position: "fixed",
          top: 0,
          right: 0,
          transform: open ? "translateX(0)" : "translateX(100%)",
          transition: "transform 0.3s ease-in-out",
          zIndex: 1000,
          boxShadow: 3,
        }}
      >
        {/* เนื้อหา */}
        <Box
          sx={{
            padding: "16px",
            overflowY: "auto",
            display: "flex",
            flexDirection: "column",
            gap: 2,
            height: "100%", // Full height to allow scrolling
          }}
        >
          {/* ส่วนหัว */}
          <Box
            sx={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            {/* ด้านซ้าย: โลโก้และข้อความ */}
            <Stack direction="row" spacing={1} alignItems="center">
              <AppsRoundedIcon sx={{ color: "#0756A4" }} />
              <Typography
                sx={{
                  color: "#0756A4",
                  fontWeight: 600,
                  fontSize: "22px",
                  fontFamily: '"Noto Sans Thai", sans-serif',
                }}
              >
                ข้อมูล & การค้นหา
              </Typography>
            </Stack>

            {/* ด้านขวา: ออกจากระบบ */}
            <Stack direction="row" spacing={1} alignItems="center">
              <Typography
                sx={{
                  color: "#0756A4",
                  fontWeight: 500,
                  fontFamily: '"Noto Sans Thai", sans-serif',
                }}
              >
                ออกจากระบบ
              </Typography>
              <AccountCircleRoundedIcon sx={{ color: "#0756A4" }} />
            </Stack>
          </Box>

          <Stack
            direction={{ xs: "column", sm: "row" }} // xs = mobile, sm ขึ้นไป = แนวนอน
            spacing={1}
            alignItems="flex-start" // ซ้อนแนวตั้งชิดซ้าย
            justifyContent="flex-start"
          >
            {/* ปุ่ม: เคลียร์ชั้นข้อมูล */}
            <Button
              variant="contained"
              startIcon={<DeleteOutlineRoundedIcon />}
              onClick={clearAllLayers} // ✅ ใช้ตรงนี้
              sx={{
                backgroundColor: "#FFE5E5",
                borderRadius: "999px",
                px: 2,
                py: 1,
                textTransform: "none",
                color: "#D32F2F",
                fontFamily: '"Noto Sans Thai", sans-serif',
                fontWeight: 500,
                fontSize: "14px",
                display: "flex",
                alignItems: "center",
                gap: 1.2,
                "&:hover": {
                  backgroundColor: "#FFCCCC",
                },
              }}
            >
              เคลียร์ชั้นข้อมูล
              {(activeLegends?.length ?? 0) > 0 && (
                <Box
                  component="span"
                  sx={{
                    backgroundColor: "#D32F2F",
                    color: "#fff",
                    borderRadius: "50%",
                    width: 24,
                    height: 24,
                    fontSize: "14px",
                    fontWeight: 600,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    ml: 1,
                  }}
                >
                  {activeLegends.length}
                </Box>
              )}
            </Button>

            {/* ปุ่ม: สัญลักษณ์ */}
            <Button
              variant="contained"
              startIcon={<FormatListBulletedRoundedIcon />}
              onClick={handleOpenLegend}
              sx={{
                backgroundColor:
                  (activeLegends?.length ?? 0) === 0 ? "#4D88C2" : "#0756A4",
                borderRadius: "999px",
                px: 2,
                py: 1,
                textTransform: "none",
                color: "#fff",
                fontFamily: '"Noto Sans Thai", sans-serif',
                fontWeight: 500,
                fontSize: "14px",
                display: "flex",
                alignItems: "center",
                gap: 1,
                "&:hover": {
                  backgroundColor:
                    (activeLegends?.length ?? 0) === 0 ? "#3b6b95" : "#064a90",
                },
              }}
            >
              สัญลักษณ์
              {(activeLegends?.length ?? 0) > 0 && (
                <Box
                  component="span"
                  sx={{
                    backgroundColor: "#fff",
                    color: "#0756A4",
                    borderRadius: "50%",
                    width: 24,
                    height: 24,
                    fontSize: "14px",
                    fontWeight: 600,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    ml: 1,
                  }}
                >
                  {activeLegends.length}
                </Box>
              )}
            </Button>

            <LegendPopup open={openLegend} onClose={handleCloseLegend} />
          </Stack>

          {/* Divider */}
          <Box
            sx={{
              borderBottom: "1px solid #787878",
              borderRadius: "10px",
            }}
          ></Box>

          {/* ปุ่ม: ชั้นข้อมูล, ข้อมูลของฉัน, ค้นหาสนามบิน */}
          <Box
            sx={{ display: "flex", justifyContent: "space-between", gap: 2 }}
          >
            <Button
              onClick={() => handleSelect("ชั้นข้อมูล")}
              sx={{
                position: "relative",
                textTransform: "none",
                fontWeight: selected === "ชั้นข้อมูล" ? "bold" : "normal",
                color: selected === "ชั้นข้อมูล" ? "#0756A4" : "#4D88C2", // Change color when selected
                fontFamily: '"Noto Sans Thai", sans-serif',
                fontSize: "18px", // Set font size to 20px
              }}
            >
              ชั้นข้อมูล
              {selected === "ชั้นข้อมูล" && (
                <Box
                  sx={{
                    position: "absolute",
                    bottom: 0,
                    left: 0,
                    width: "100%",
                    height: "2px",
                    backgroundColor:
                      selected === "ชั้นข้อมูล" ? "#0756A4" : "#4D88C2", // Match the text color
                  }}
                />
              )}
            </Button>
            <Button
              onClick={() => handleSelect("ข้อมูลของฉัน")}
              sx={{
                position: "relative",
                textTransform: "none",
                fontWeight: selected === "ข้อมูลของฉัน" ? "bold" : "normal",
                color: selected === "ข้อมูลของฉัน" ? "#0756A4" : "#4D88C2", // Change color when selected
                fontFamily: '"Noto Sans Thai", sans-serif',
                fontSize: "18px", // Set font size to 20px
              }}
            >
              ข้อมูลของฉัน
              {selected === "ข้อมูลของฉัน" && (
                <Box
                  sx={{
                    position: "absolute",
                    bottom: 0,
                    left: 0,
                    width: "100%",
                    height: "2px",
                    backgroundColor:
                      selected === "ข้อมูลของฉัน" ? "#0756A4" : "#4D88C2", // Match the text color
                  }}
                />
              )}
            </Button>
            <Button
              onClick={() => handleSelect("ค้นหาสนามบิน")}
              sx={{
                position: "relative",
                textTransform: "none",
                fontWeight: selected === "ค้นหาสนามบิน" ? "bold" : "normal",
                color: selected === "ค้นหาสนามบิน" ? "#0756A4" : "#4D88C2", // Change color when selected
                fontFamily: '"Noto Sans Thai", sans-serif',
                fontSize: "18px", // Set font size to 20px
              }}
              startIcon={<SearchIcon />} // Add magnifying glass icon
            >
              ค้นหาสนามบิน
              {selected === "ค้นหาสนามบิน" && (
                <Box
                  sx={{
                    position: "absolute",
                    bottom: 0,
                    left: 0,
                    width: "100%",
                    height: "2px",
                    backgroundColor:
                      selected === "ค้นหาสนามบิน" ? "#0756A4" : "#4D88C2", // Match the text color
                  }}
                />
              )}
            </Button>
          </Box>

          {/* Conditional rendering based on the selected value */}
          <Box sx={{ height: "100%", overflowY: "auto" }}>
            <Box
              sx={{
                display: selected === "ชั้นข้อมูล" ? "block" : "none",
                height: "100%",
              }}
            >
              <LayerData />
            </Box>
            <Box
              sx={{
                display: selected === "ข้อมูลของฉัน" ? "block" : "none",
                height: "100%",
              }}
            >
              <ImportData />
            </Box>
            <Box
              sx={{
                display: selected === "ค้นหาสนามบิน" ? "block" : "none",
                height: "100%",
              }}
            >
              <FindAnAirport />
            </Box>
          </Box>
        </Box>
      </Box>

      
    </>
  );
}

export default LayerControl;