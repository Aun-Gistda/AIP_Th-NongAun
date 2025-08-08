import React, { useState, useContext } from "react";
import {
  Box,
  Button,
  Typography,
  Dialog,
  DialogTitle,
  DialogContent,
  IconButton,
  Checkbox,
  Zoom,
  Fade,
  LinearProgress,
  Chip,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import DeleteIcon from "@mui/icons-material/Delete";
import EditIcon from "@mui/icons-material/Edit";
import CloudUploadIcon from "@mui/icons-material/CloudUpload";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import ErrorIcon from "@mui/icons-material/Error";
import AttachFileIcon from "@mui/icons-material/AttachFile";
import JSZip from "jszip";
import MapDataContext from "../2D/MapDataContext";
import layerIcon from "/assets/img/navaid_placeholder.png";

function ImportData() {
  const [openDialog, setOpenDialog] = useState(false);
  const [manageMode, setManageMode] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [dragOver, setDragOver] = useState(false);

  const {
    geoData,
    setGeoData,
    uploadedFiles,
    setUploadedFiles,
    activeLayers,
    setActiveLayers,
    selectedFiles,
    setSelectedFiles,
    fileCheckResults,
    setFileCheckResults,
  } = useContext(MapDataContext);

  const handleOpen = () => setOpenDialog(true);
  const handleClose = () => {
    setOpenDialog(false);
    setFileCheckResults([]);
    setDragOver(false);
  };

  const handleFileChange = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    
    // Simulate upload delay for better UX
    await new Promise(resolve => setTimeout(resolve, 800));

    const isValid =
      /\.(kml|kmz)$/i.test(file.name) && file.size <= 15 * 1024 * 1024;
    const newResult = {
      file,
      valid: isValid,
      message: isValid
        ? "เยี่ยมเลย! ไฟล์ของคุณถูกต้องและพร้อมใช้งานแล้ว"
        : "ไฟล์ของคุณไม่ถูกต้อง ลองตรวจสอบและอัปโหลดใหม่อีกครั้ง",
    };

    setFileCheckResults([newResult]);
    setIsUploading(false);
  };

  const handleImportValidFiles = async () => {
    const validFiles = fileCheckResults
      .filter((r) => r.valid)
      .map((r) => r.file);
    if (validFiles.length === 0) return;

    try {
      const geoList = await Promise.all(validFiles.map(parseKmlOrKmz));
      const newGeoData = geoList.flat();
      const newUploadedFiles = [...uploadedFiles, ...validFiles];
      const newActive = [...activeLayers, ...validFiles.map((f) => f.name)];

      setUploadedFiles(newUploadedFiles);
      setActiveLayers(newActive);
      setGeoData((prev) => [...prev, ...newGeoData]);

      setFileCheckResults([]);
      setOpenDialog(false);
    } catch (err) {
      alert("เกิดข้อผิดพลาดในการอ่านไฟล์: " + err.message);
    }
  };

  const parseKmlOrKmz = async (file) => {
    if (file.name.endsWith(".kmz")) {
      const zip = await JSZip.loadAsync(file);
      const kmlFile = Object.values(zip.files).find((f) =>
        f.name.endsWith(".kml")
      );
      if (!kmlFile) throw new Error("ไม่พบไฟล์ .kml ภายใน .kmz");
      const kmlText = await kmlFile.async("text");
      return parseKmlText(kmlText, file.name);
    } else {
      const text = await file.text();
      return parseKmlText(text, file.name);
    }
  };

  const parseKmlText = (text, sourceFile) => {
    const parser = new DOMParser();
    const xml = parser.parseFromString(text, "application/xml");
    const placemarks = xml.getElementsByTagName("Placemark");
    const output = [];
    for (let i = 0; i < placemarks.length; i++) {
      const name =
        placemarks[i].getElementsByTagName("name")[0]?.textContent ||
        `ตำแหน่งที่ ${i + 1}`;
      const coords = placemarks[i]
        .getElementsByTagName("coordinates")[0]
        ?.textContent?.trim();
      if (!coords) continue;
      const [lng, lat] = coords.split(",").map(parseFloat);
      output.push({ name, lat, lng, source: sourceFile });
    }
    return output;
  };

  const toggleLayer = (filename) => {
    if (manageMode) return;
    setActiveLayers((prev) => {
      const updated = prev.includes(filename)
        ? prev.filter((f) => f !== filename)
        : [...prev, filename];
      const activeFiles = uploadedFiles.filter((file) =>
        updated.includes(file.name)
      );
      Promise.all(activeFiles.map(parseKmlOrKmz)).then((results) => {
        const combined = results.flat();
        setGeoData(combined);
      });
      return updated;
    });
  };

  const toggleSelectFile = (filename) => {
    setSelectedFiles((prev) =>
      prev.includes(filename)
        ? prev.filter((f) => f !== filename)
        : [...prev, filename]
    );
  };

  const selectAllFiles = () => {
    const allSelected = selectedFiles.length === uploadedFiles.length;
    setSelectedFiles(allSelected ? [] : uploadedFiles.map((file) => file.name));
  };

  const deleteSelected = () => {
    const remaining = uploadedFiles.filter(
      (f) => !selectedFiles.includes(f.name)
    );
    setUploadedFiles(remaining);
    setSelectedFiles([]);
    setActiveLayers((prev) => prev.filter((f) => !selectedFiles.includes(f)));
    const activeFiles = remaining.filter((file) =>
      activeLayers.includes(file.name)
    );
    Promise.all(activeFiles.map(parseKmlOrKmz)).then((results) => {
      const combined = results.flat();
      setGeoData(combined);
    });
  };

  const removeCheckedFile = (indexToRemove) => {
    setFileCheckResults((prev) =>
      prev.filter((_, idx) => idx !== indexToRemove)
    );
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    setDragOver(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setDragOver(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragOver(false);
    handleFileChange({ target: { files: e.dataTransfer.files } });
  };

  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  return (
    <Box>
      {/* กล่องแสดงไฟล์ */}
      <Box
        sx={{
              display: "grid",
              gridTemplateColumns: "repeat(3, 1fr)",
              gap: 2,
              mt: 1,
            }}
      >
        {uploadedFiles.map((file, index) => {
          const isActive = activeLayers.includes(file.name);
          const isSelected = selectedFiles.includes(file.name);
          return (
            <Box
              key={index}
              onClick={() => toggleLayer(file.name)}
              sx={{
                width: "100%",
                height: 100,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                cursor: manageMode ? "default" : "pointer",
                position: "relative",
              }}
            >
              {manageMode && (
                <Checkbox
                  checked={isSelected}
                  onChange={() => toggleSelectFile(file.name)}
                  sx={{ position: "absolute", top: 0, right: 0 }}
                />
              )}
              <Box
                component="img"
                src={layerIcon}
                alt={file.name}
                sx={{
                  width: "100%",
                  height: 60,
                  objectFit: "cover",
                  backgroundColor: "#eee",
                  borderRadius: 2,
                  border: isActive ? "2px solid #8CB5DE" : "1px solid #ccc",
                  boxShadow: isActive
                    ? "0 0 6px rgba(25, 118, 210, 0.5)"
                    : "none",
                  transition: "all 0.2s",
                  boxSizing: "border-box",
                }}
              />
              <Typography
                mt={0.5}
                align="center"
                fontSize={12}
                lineHeight={1.2}
                sx={{
                  fontFamily: '"Noto Sans Thai", sans-serif',
                  color: isActive ?'#0756A4': '#212121',
                  fontWeight: "normal",
                  display: "-webkit-box",
                  WebkitLineClamp: 2,
                  WebkitBoxOrient: "vertical",
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                  minHeight: "2.4em",
                  px: 0.5,
                }}
              >
                {file.name}
              </Typography>
            </Box>
          );
        })}
      </Box>

      {/* ปุ่มนำเข้าข้อมูล */}
      <Box
        sx={{
          position: "fixed",
          bottom: 104,
          left: 0,
          right: 0,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          zIndex: 998,
        }}
      >
        <Typography
          color="primary"
          fontWeight="normal"
          fontSize="18px"
          sx={{ fontFamily: '"Noto Sans Thai", sans-serif' }}
        >
          นำเข้าข้อมูลเชิงพื้นที่
        </Typography>
        <Typography
          variant="body2"
          sx={{
            color: "#888",
            fontSize: "14px",
            fontFamily: '"Noto Sans Thai", sans-serif',
          }}
        >
          รองรับการอัปโหลดไฟล์ข้อมูลรูปแบบ .KML และ .KMZ
        </Typography>
        <Button
          variant="contained"
          onClick={handleOpen}
          sx={{
            mt: 1,
            px: 6,
            py: 1.2,
            borderRadius: "12px",
            backgroundColor: "#E8ECF3",
            color: "#0756A4",
            fontWeight: "normal",
            fontSize: "16px",
            fontFamily: '"Noto Sans Thai", sans-serif',
            boxShadow: "none",
            "&:hover": {
              backgroundColor: "#dbe3ec",
            },
          }}
        >
          นำเข้าข้อมูล
        </Button>
      </Box>

      {/* Footer จัดการข้อมูล */}
      <Box
        sx={{
          position: "fixed",
          bottom: 0,
          left: 0,
          right: 0,
          zIndex: 1000,
          px: 2,
          py: 2,
          backgroundColor: "#fff",
        }}
      >
        <Box
          display="flex"
          justifyContent="flex-end"
          alignItems="center"
          gap={1}
        >
          {manageMode && (
            <Zoom in={manageMode}>
              <Box display="flex" gap={1}>
                <Button
                  size="small"
                  onClick={selectAllFiles}
                  sx={{
                    fontFamily: '"Noto Sans Thai", sans-serif',
                    color: "#0756A4",
                  }}
                >
                  <Checkbox
                    size="small"
                    checked={selectedFiles.length === uploadedFiles.length}
                  />{" "}
                  เลือกทั้งหมด
                </Button>
                <Button
                  variant="contained"
                  color="error"
                  size="small"
                  onClick={deleteSelected}
                  startIcon={<DeleteIcon />}
                  sx={{
                    height: 40,
                    borderRadius: "999px",
                    fontFamily: '"Noto Sans Thai", sans-serif',
                  }}
                >
                  ลบเลเยอร์
                </Button>
              </Box>
            </Zoom>
          )}

          <Button
            variant="text"
            startIcon={<EditIcon />}
            onClick={() => setManageMode((prev) => !prev)}
            sx={{
              fontFamily: '"Noto Sans Thai", sans-serif',
              color: "#0756A4",
              fontWeight: 500,
            }}
          >
            จัดการข้อมูล
          </Button>
        </Box>
      </Box>

      {/* Simple Clean Dialog */}
      <Dialog
        open={openDialog}
        onClose={handleClose}
        maxWidth="xs"
        fullWidth
        PaperProps={{
          sx: {
            borderRadius: 3,
            boxShadow: "0 8px 32px rgba(0,0,0,0.12)",
            overflow: "hidden",
          },
        }}
      >
        <DialogTitle
          sx={{
            fontFamily: '"Noto Sans Thai", sans-serif',
            color: "#0756A4",
            fontWeight: "600",
            fontSize: "18px",
            textAlign: "center",
            position: "relative",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            // borderBottom: "1px solid #f1f5f9",
          }}
        >
          นำเข้าข้อมูลเชิงพื้นที่
          <IconButton
            onClick={handleClose}
            sx={{ 
              position: "absolute", 
              right: 8, 
              top: 8,
              color: "#64748b",
              "&:hover": {
                backgroundColor: "#f1f5f9",
              },
            }}
          >
            <CloseIcon />
          </IconButton>
        </DialogTitle>

        <DialogContent sx={{ p: 3 }}>
          <Typography
            sx={{
              fontSize: "14px",
              fontFamily: '"Noto Sans Thai", sans-serif',
              color: "#64748b",
              textAlign: "center",
              mb: 2,
            }}
          >
            กรุณาอัปโหลดไฟล์ .KML หรือ .KMZ เท่านั้น (ไม่เกิน 15MB)
          </Typography>
          
          <Box sx={{ display: "flex", justifyContent: "center", gap: 1, mb: 3 }}>
            <Chip
              label="KML"
              size="small"
              sx={{
                backgroundColor: "#e0f2fe",
                color: "#0277bd",
                fontFamily: '"Noto Sans Thai", sans-serif',
                fontWeight: "600",
              }}
            />
            <Chip
              label="KMZ"
              size="small"
              sx={{
                backgroundColor: "#e8f5e9",
                color: "#2e7d32",
                fontFamily: '"Noto Sans Thai", sans-serif',
                fontWeight: "600",
              }}
            />
            <Chip
              label="< 15MB"
              size="small"
              sx={{
                backgroundColor: "#fff3e0",
                color: "#f57c00",
                fontFamily: '"Noto Sans Thai", sans-serif',
                fontWeight: "600",
              }}
            />
          </Box>

          {isUploading && (
            <Box sx={{ mb: 3 }}>
              <Typography
                sx={{
                  fontSize: "14px",
                  fontFamily: '"Noto Sans Thai", sans-serif',
                  color: "#0756A4",
                  mb: 1,
                  textAlign: "center",
                }}
              >
                กำลังประมวลผลไฟล์...
              </Typography>
              <LinearProgress
                sx={{
                  borderRadius: 2,
                  height: 6,
                  backgroundColor: "#e3f2fd",
                  "& .MuiLinearProgress-bar": {
                    backgroundColor: "#0756A4",
                  },
                }}
              />
            </Box>
          )}

          {!isUploading && fileCheckResults.length === 0 ? (
            <Box
              component="label"
              htmlFor="upload-kml"
              onDrop={handleDrop}
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              sx={{
                border: dragOver 
                  ? "2px dashed #0756A4" 
                  : "2px dashed #cbd5e1",
                borderRadius: 2,
                backgroundColor: dragOver 
                  ? "rgba(7, 86, 164, 0.05)" 
                  : "#f8fafc",
                minHeight: 120,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                color: dragOver ? "#0756A4" : "#64748b",
                fontWeight: "500",
                fontFamily: '"Noto Sans Thai", sans-serif',
                cursor: "pointer",
                mb: 3,
                py: 2,
                textAlign: "center",
                transition: "all 0.2s ease",
                "&:hover": {
                  backgroundColor: "rgba(7, 86, 164, 0.05)",
                  borderColor: "#0756A4",
                },
              }}
            >
              <CloudUploadIcon 
                sx={{ 
                  fontSize: 40, 
                  mb: 1,
                  color: dragOver ? "#0756A4" : "#94a3b8",
                  transition: "color 0.2s ease",
                }} 
              />
              <Typography
                sx={{
                  fontSize: "14px",
                  fontWeight: "500",
                  mb: 0.5,
                  color: dragOver ? "#0756A4" : "#475569",
                  fontFamily: '"Noto Sans Thai", sans-serif',
                }}
              >
                ลากไฟล์ .KML/.KMZ มาที่นี่
              </Typography>
              <Typography
                sx={{
                  fontSize: "12px",
                  color: "#64748b",
                  mb: 1,
                  fontFamily: '"Noto Sans Thai", sans-serif',
                }}
              >
                หรือคลิกเพื่อเลือกไฟล์
              </Typography>
              <Typography
                sx={{
                  fontSize: "11px",
                  color: "#94a3b8",
                  backgroundColor: "#f1f5f9",
                  borderRadius: "12px",
                  px: 2,
                  py: 0.5,
                }}
              >
                รองรับ .KML, .KMZ (สูงสุด 15MB)
              </Typography>
              <input
                id="upload-kml"
                type="file"
                accept=".kml,.kmz"
                hidden
                onChange={handleFileChange}
              />
            </Box>
          ) : (
            !isUploading && fileCheckResults.map(({ file, valid, message }, idx) => (
              <Box
                key={idx}
                sx={{
                  display: "flex",
                  alignItems: "center",
                  mb: 2,
                  p: 2,
                  borderRadius: 2,
                  backgroundColor: valid ? "#f0f9ff" : "#fef2f2",
                  border: valid ? "1px solid #bae6fd" : "1px solid #fecaca",
                }}
              >
                <Box
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    mr: 2,
                    minWidth: 24,
                  }}
                >
                  {valid ? (
                    <CheckCircleIcon sx={{ color: "#10b981", fontSize: 24 }} />
                  ) : (
                    <ErrorIcon sx={{ color: "#ef4444", fontSize: 24 }} />
                  )}
                </Box>
                <Box flex={1}>
                  <Typography
                    sx={{
                      fontSize: "14px",
                      fontFamily: '"Noto Sans Thai", sans-serif',
                      fontWeight: "600",
                      color: "#1e293b",
                      mb: 0.5,
                    }}
                  >
                    {file.name}
                  </Typography>
                  <Typography
                    sx={{
                      fontSize: "12px",
                      color: "#64748b",
                      fontFamily: '"Noto Sans Thai", sans-serif',
                      mb: 0.5,
                    }}
                  >
                    {formatFileSize(file.size)}
                  </Typography>
                  <Typography
                    sx={{
                      fontSize: "13px",
                      color: valid ? "#059669" : "#dc2626",
                      fontFamily: '"Noto Sans Thai", sans-serif',
                      fontWeight: "500",
                    }}
                  >
                    {message}
                  </Typography>
                </Box>
                <IconButton 
                  size="small" 
                  onClick={() => removeCheckedFile(idx)}
                  sx={{
                    color: "#64748b",
                    "&:hover": {
                      backgroundColor: "rgba(0,0,0,0.04)",
                    },
                  }}
                >
                  <CloseIcon fontSize="small" />
                </IconButton>
              </Box>
            ))
          )}

          <Button
            variant="contained"
            fullWidth
            onClick={handleImportValidFiles}
            disabled={fileCheckResults.filter((f) => f.valid).length === 0}
            sx={{
              backgroundColor: "#0756A4",
              fontWeight: "600",
              fontFamily: '"Noto Sans Thai", sans-serif',
              borderRadius: "8px",
              py: 1.5,
              fontSize: "16px",
              boxShadow: "none",
              "&:hover": { 
                backgroundColor: "#1565c0",
              },
              "&:disabled": {
                backgroundColor: "#e2e8f0",
                color: "#94a3b8",
              },
            }}
          >
            นำเข้าข้อมูล
          </Button>
        </DialogContent>
      </Dialog>
    </Box>
  );
}

export default ImportData;