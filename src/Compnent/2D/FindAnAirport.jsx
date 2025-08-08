import React, { useState } from "react";
import { Box, Typography, Autocomplete, TextField, Grid } from "@mui/material";
import planeIcon from "/assets/img/logo/plane_icon.png";
// import navaidPlaceholder from "/assets/img/logo/navaid_placeholder.png";

// Mock ข้อมูลสนามบิน
const mockAirportsInThailand = [
  { id: 1, name: "ท่าอากาศยานสุวรรณภูมิ (BKK)", code: "BKK" },
  { id: 2, name: "ท่าอากาศยานดอนเมือง (DMK)", code: "DMK" },
  { id: 3, name: "ท่าอากาศยานเชียงใหม่ (CNX)", code: "CNX" },
  { id: 4, name: "ท่าอากาศยานภูเก็ต (HKT)", code: "HKT" },
  { id: 5, name: "ท่าอากาศยานหาดใหญ่ (HDY)", code: "HDY" },
  { id: 6, name: "ท่าอากาศยานอุดรธานี (UTH)", code: "UTH" },
  { id: 7, name: "ท่าอากาศยานขอนแก่น (KKC)", code: "KKC" },
  { id: 8, name: "ท่าอากาศยานสุราษฎร์ธานี (URT)", code: "URT" },
  { id: 9, name: "ท่าอากาศยานนครศรีธรรมราช (NST)", code: "NST" },
  { id: 10, name: "ท่าอากาศยานตรัง (TST)", code: "TST" },
  { id: 11, name: "ท่าอากาศยานเชียงราย (CEI)", code: "CEI" },
  { id: 12, name: "ท่าอากาศยานน่านนคร (NNT)", code: "NNT" },
  { id: 13, name: "ท่าอากาศยานพิษณุโลก (PHS)", code: "PHS" },
  { id: 14, name: "ท่าอากาศยานแม่ฟ้าหลวง เชียงราย (CEI)", code: "CEI" },
  { id: 15, name: "ท่าอากาศยานลำปาง (LPT)", code: "LPT" },
];

// Mock ข้อมูลเครื่องช่วยเดินอากาศ
const mockNavaidPoints = [
  { id: 1, name: "Aerodrome Reference Point: ARP", type: "ARP" },
  { id: 2, name: "Runway Threshold: THR", type: "THR" },
  { id: 3, name: "Control Survey Network", type: "CSN" },
  { id: 4, name: "Non-Direction Beacon: NDB", type: "NDB" },
  { id: 5, name: "Doppler VHF Omnidirectional Range: DVOR", type: "DVOR" },
  { id: 6, name: "Distance Measuring Equipment: DME", type: "DME" },
  { id: 7, name: "Localizer: LLZ", type: "LLZ" },
  { id: 8, name: "Glide Path: GP", type: "GP" },
  { id: 9, name: "Marker", type: "Marker" },
  { id: 10, name: "Significant Point", type: "Significant" },
  { id: 11, name: "Significant Point", type: "Significant" },
];

function FindAnAirport() {
  const [selectedAirport, setSelectedAirport] = useState(null);
  const [activeLayers, setActiveLayers] = useState([]);

  const toggleLayer = (type) => {
    setActiveLayers((prev) =>
      prev.includes(type) ? prev.filter((t) => t !== type) : [...prev, type]
    );
  };

  return (
    <Box>
      {/* หัวข้อ */}
      <Typography
        sx={{
          color: "#0756A4",
          fontWeight: "normal",
          fontSize: "20px",
          fontFamily: '"Noto Sans Thai", sans-serif',
        }}
      >
        ค้นหาสนามบินที่สนใจ
      </Typography>
      <Typography
        sx={{
          color: "#000000",
          fontWeight: "normal",
          fontSize: "14px",
          fontFamily: '"Noto Sans Thai", sans-serif',
          mb: 1,
        }}
      >
        ลองใช้เครื่องมือค้นหาสนามบินด้านล่าง
      </Typography>

      {/* Autocomplete */}
      <Autocomplete
        options={mockAirportsInThailand}
        getOptionLabel={(option) => option.name}
        onChange={(event, newValue) => setSelectedAirport(newValue)}
        isOptionEqualToValue={(option, value) => option.id === value.id}
        renderInput={(params) => (
          <TextField
            {...params}
            placeholder="ค้นหาสนามบิน..."
            variant="outlined"
            sx={{
              width: "100%",
              fontFamily: '"Noto Sans Thai", sans-serif',
              "& .MuiOutlinedInput-root": {
                borderRadius: "50px",
                height: 45,
                fontFamily: '"Noto Sans Thai", sans-serif',
                "& fieldset": { borderColor: "#0756A4" },
                "&:hover fieldset": { borderColor: "#0756A4" },
                "&.Mui-focused fieldset": {
                  borderColor: "#0756A4",
                  borderWidth: 1,
                  borderRadius: " 20px 20px 0px 0px",
                },
              },
            }}
          />
        )}
        renderOption={(props, option, { index }) => (
          <li
            {...props}
            style={{
              fontFamily: '"Noto Sans Thai", sans-serif',
              fontSize: "14px",
              padding: "8px 16px",
              borderBottom:
                index !== mockAirportsInThailand.length - 1
                  ? "1px solid #0756A4"
                  : "none",
              backgroundColor: props["aria-selected"] ? "#E3F2FD" : "white",
            }}
          >
            {option.name}
          </li>
        )}
        PaperComponent={({ children, ...rest }) => (
          <ul
            {...rest}
            style={{
              border: "1px solid #0756A4",
              borderTop: "none",
              borderRadius: "0px 0px 30px 30px",
              padding: 0,
              margin: 0,
              listStyle: "none",
            }}
          >
            {children}
          </ul>
        )}
      />

      {/* แสดงผลตามการเลือก */}
      {selectedAirport ? (
        <>
          <Typography
            mt={2}
            sx={{
              fontWeight: "normal",
              color: "#0756A4",
              fontFamily: '"Noto Sans Thai", sans-serif',
              fontSize: "18px",
            }}
          >
            ตำแหน่งเครื่องช่วยทางเดินอากาศ
          </Typography>

          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: "repeat(3, 1fr)",
              gap: 2,
              mt: 1,
            }}
          >
            {mockNavaidPoints.map((point) => {
              const isActive = activeLayers.includes(point.type);
              return (
                <Box
                  key={point.id}
                  onClick={() => toggleLayer(point.type)}
                  sx={{
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "left",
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
                    }}
                  />
                  <Typography
                    sx={{
                      fontWeight: 500,
                      fontFamily: '"Noto Sans Thai", sans-serif',
                      fontSize: "12px",
                      textAlign: "left",
                      mt: 1,
                    }}
                  >
                    {point.name}
                  </Typography>
                  <Typography
                    variant="caption"
                    sx={{
                      fontSize: "12px",
                      color: "#777",
                      fontFamily: '"Noto Sans Thai", sans-serif',
                      textAlign: "center",
                    }}
                  />
                </Box>
              );
            })}
          </Box>
        </>
      ) : (
        <Box textAlign="center" mt={4}>
          <img
            src={planeIcon}
            alt="Airport icon"
            style={{ width: "auto", height: "auto", marginBottom: 16 }}
          />
          <Typography
            variant="h6"
            color="primary"
            fontWeight="bold"
            sx={{ fontFamily: '"Noto Sans Thai", sans-serif' }}
          >
            ผู้ใช้งานสามารถเลือกสนามบินที่ต้องการ
          </Typography>
          <Typography
            color="text.secondary"
            sx={{ fontFamily: '"Noto Sans Thai", sans-serif' }}
          >
            เลือกสนามบินเพื่อดูข้อมูลที่เกี่ยวข้อง
          </Typography>
        </Box>
      )}
    </Box>
  );
}

export default FindAnAirport;
