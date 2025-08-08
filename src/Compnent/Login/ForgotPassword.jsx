import React, { useState } from "react";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  TextField,
  Button,
  Typography,
  Stack,
  DialogActions,
  IconButton,
  Box,
} from "@mui/material";
import { Close as CloseIcon, Email as EmailIcon } from "@mui/icons-material";
import Swal from "sweetalert2";
import axios from "axios";

const ForgotPassword = ({ open, onClose }) => {
  const [email, setEmail] = useState("");

  const handleForgotPassword = async () => {
    if (!email) {
      Swal.fire({
        icon: "warning",
        title: "โปรดกรอกอีเมลของคุณ",
        confirmButtonColor: "#0756A4"
      });

      onClose();
      return;
    }

    // ✅ ตรวจสอบรูปแบบอีเมลด้วย regex
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      Swal.fire({
        icon: "warning",
        title: "รูปแบบอีเมลไม่ถูกต้อง",
        text: "กรุณากรอกอีเมลให้ถูกต้อง เช่น example@email.com",
        confirmButtonColor: "#0756A4"
      });
      setEmail("");
      onClose();
      return;
    }

    try {
      const response = await axios.post("/forgot-password", { identifier: email });
      Swal.fire({
        icon: "success",
        title: "ส่งลิงก์รีเซ็ตรหัสผ่านแล้ว!",
        text: response.data.message,
        confirmButtonColor: "#0756A4"
      });
      setEmail("");
      onClose(); // ปิด Pop-up หลังส่งสำเร็จ
    } catch (error) {
      Swal.fire({
        icon: "error",
        title: "เกิดข้อผิดพลาด",
        text: error.response?.data?.message || "กรุณาลองใหม่",
        confirmButtonColor: "#0756A4"
      });
      onClose();
    }
  };


  return (
    <Dialog
      open={open}
      onClose={onClose}
      PaperProps={{
        sx: {
          borderRadius: "10px",
          p: 4,
          width: 450,
          maxWidth: "90vw",
          position: "relative",
          background: "linear-gradient(145deg, #ffffff 0%, #f8f9fa 100%)",
          boxShadow: "0 20px 40px rgba(0,0,0,0.1), 0 10px 25px rgba(0,0,0,0.05)",
        },
      }}
    >
      {/* ปุ่มกากบาท (X) มุมขวาบน */}
      <IconButton
        onClick={onClose}
        sx={{
          position: "absolute",
          top: 16,
          right: 16,
          color: "#666",
          bgcolor: "rgba(0,0,0,0.04)",
          width: 40,
          height: 40,
          "&:hover": {
            bgcolor: "rgba(0,0,0,0.08)",
            color: "#0756A4",
            transform: "scale(1.1)",
          },
          transition: "all 0.2s ease",
        }}
      >
        <CloseIcon fontSize="small" />
      </IconButton>

      {/* Header */}
      <Box sx={{ textAlign: "center" }}>
        <DialogTitle
          sx={{
            textAlign: "center",
            fontWeight: "bold",
            fontSize: "1.8rem",
            color: "#0756A4",
            p: 0,
          }}
        >
          ลืมรหัสผ่าน
        </DialogTitle>
      </Box>

      <DialogContent sx={{ px: 0 }}>
        <Typography
          variant="body1"
          align="center"
          sx={{
            mb: 1,
            color: "#666",
            lineHeight: 1.6,
            fontSize: "0.95rem"
          }}
        >
          กรุณากรอกอีเมลของท่าน เพื่อรับลิงก์สำหรับรีเซ็ตรหัสผ่านใหม่
        </Typography>

        <Stack spacing={2}>
          <TextField
            fullWidth
            placeholder="กรอกอีเมลของคุณ"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            InputProps={{
              startAdornment: (
                <EmailIcon sx={{ color: "#0756A4", mr: 1, fontSize: 20 }} />
              ),
            }}
            sx={{
              "& .MuiOutlinedInput-root": {
                borderRadius: "15px",
                bgcolor: "#f8f9fa",
                border: "2px solid transparent",
                transition: "all 0.3s ease",
                "&:hover": {
                  bgcolor: "#f0f1f2",
                  borderColor: "#0756A4",
                },
                "&.Mui-focused": {
                  bgcolor: "#fff",
                  borderColor: "#0756A4",
                  boxShadow: "0 0 0 3px rgba(7, 86, 164, 0.1)",
                },
                "& fieldset": {
                  border: "none",
                },
              },
              "& .MuiInputBase-input": {
                padding: "16px 14px",
                fontSize: "0.95rem",
              },
            }}
          />
        </Stack>
      </DialogContent>

      <DialogActions sx={{ flexDirection: "column", gap: 1, px: 0, pb: 0, }}>
        <Button
          fullWidth
          variant="contained"
          onClick={handleForgotPassword}
          sx={{
            fontSize: "16px",
            width: 200,
            bgcolor: "#0756A4",
            borderRadius: "15px",
            "&:hover": { bgcolor: "#064a91" },
          }}
        >
          ส่งลิงค์รีเซ็ตรหัสผ่าน
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default ForgotPassword;