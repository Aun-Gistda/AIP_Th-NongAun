import React, { useState } from "react";
import {
  Stack,
  Typography,
  TextField,
  InputAdornment,
  IconButton,
  FormControlLabel,
  Checkbox,
  Button,
  Link,
  Box,
} from "@mui/material";
import { Eye, EyeOff, User, Lock } from "lucide-react";
import { useNavigate } from "react-router-dom";
import Swal from "sweetalert2";
import ForgotPassword from "./ForgotPassword"; // ✅ Import Pop-up ลืมรหัสผ่าน

const inputStyle = {
  "& .MuiOutlinedInput-root": {
    borderRadius: "20px",
    "& fieldset": { borderColor: "#0756A4", borderWidth: "2px" },
    "&:hover fieldset": { borderColor: "#0756A4" },
    "&.Mui-focused fieldset": { borderColor: "#0756A4" },
  },
};

const LoginForm = ({ setIsRegistering }) => {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [openForgotPassword, setOpenForgotPassword] = useState(false);
  const navigate = useNavigate();

  // ✅ ฟังก์ชันเข้าสู่ระบบ
  const handleLogin = async () => {
    if (!username || !password) {
      Swal.fire({ icon: "warning", title: "โปรดกรอกข้อมูลของท่าน" });
      return;
    }

    try {
      const response = await fetch("/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ identifier: username, password }),
      });

      if (!response.ok) throw new Error("ชื่อผู้ใช้งานหรือรหัสผ่านไม่ถูกต้อง");
      const data = await response.json();

      if (data.token) {
        if (rememberMe) {
          localStorage.setItem("token", data.token);
          localStorage.setItem("isLoggedIn", "true");
        } else {
          sessionStorage.setItem("token", data.token);
          localStorage.setItem("isLoggedIn", "true");
        }
        Swal.fire({
          icon: "success",
          title: "เข้าสู่ระบบสำเร็จ!",
          text: "กำลังพาคุณเข้าสู่ระบบ",
          showConfirmButton: false,
          timer: 1000,
          timerProgressBar: true,
        }).then(() => navigate("/2Dmap"));
      }
    } catch (error) {
      Swal.fire({ icon: "error", title: "ชื่อผู้ใช้งานหรือรหัสผ่านไม่ถูกต้อง" });
    }
  };

  // ✅ Enter เพื่อ Login เฉพาะเมื่อกรอกครบทั้งชื่อผู้ใช้และรหัสผ่าน
  const handleKeyDown = (e) => {
    if (e.key === "Enter" && username.trim() !== "" && password.trim() !== "") {
      handleLogin();
    }
  };


  return (
    <Stack spacing={3} onKeyDown={handleKeyDown}>
      <Box mb={4} sx={{ textAlign: "center" }}>
        <Typography variant="h5" fontWeight="bold">ยินดีต้อนรับ</Typography>
        <Typography color="text.secondary">เข้าสู่ระบบ</Typography>
      </Box>

      {/* Username */}
      <Stack spacing={1}>
        <Stack direction="row" alignItems="center" spacing={1}>
          <User size={18} color="#0756A4" />
          <Typography fontSize={14} fontWeight="medium" color="#0756A4">ชื่อผู้ใช้งาน</Typography>
        </Stack>
        <TextField
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          placeholder="ป้อนชื่อผู้ใช้งาน"
          fullWidth
          sx={inputStyle}
        />
      </Stack>

      {/* Password */}
      <Stack spacing={1}>
        <Stack direction="row" alignItems="center" spacing={1}>
          <Lock size={18} color="#0756A4" />
          <Typography fontSize={14} fontWeight="medium" color="#0756A4">รหัสผ่าน</Typography>
        </Stack>
        <TextField
          type={showPassword ? "text" : "password"}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="ป้อนรหัสผ่าน"
          fullWidth
          InputProps={{
            endAdornment: (
              <InputAdornment position="end">
                <IconButton onClick={() => setShowPassword(!showPassword)} edge="end">
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </IconButton>
              </InputAdornment>
            ),
          }}
          sx={inputStyle}
        />
      </Stack>

      {/* Remember Me + Forgot Password */}
      <Stack direction="row" justifyContent="space-between" alignItems="center">
        <FormControlLabel
          control={
            <Checkbox
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
              sx={{ color: "#0756A4", "&.Mui-checked": { color: "#0756A4" } }}
            />
          }
          label="จดจำการเข้าสู่ระบบ"
        />
        <Link
          component="button"
          underline="hover"
          sx={{ color: "#0756A4", fontWeight: 500 }}
          onClick={() => setOpenForgotPassword(true)}
        >
          ลืมรหัสผ่าน
        </Link>
      </Stack>

      {/* ปุ่มเข้าสู่ระบบ */}
      <Box sx={{ display: "flex", justifyContent: "center" }}>
        <Button
          variant="contained"
          onClick={handleLogin}
          sx={{
            fontSize: "16px",
            width: 200,
            bgcolor: "#0756A4",
            borderRadius: "15px",
            "&:hover": { bgcolor: "#064a91" },
          }}
        >
          เข้าสู่ระบบ
        </Button>
      </Box>

      {/* ลิงก์ลงทะเบียน */}
      <Typography align="center" variant="body2">
        ยังไม่มีบัญชีผู้ใช้ใช่ไหม?{" "}
        <Link
          component="button"
          underline="hover"
          onClick={() => setIsRegistering(true)}
          sx={{ color: "#0756A4", fontWeight: 500 }}
        >
          ลงทะเบียน
        </Link>{" "}
        เพื่อเข้าใช้งาน
      </Typography>

      {/* ✅ Pop-up ลืมรหัสผ่าน */}
      <ForgotPassword open={openForgotPassword} onClose={() => setOpenForgotPassword(false)} />
    </Stack>
  );
};

export default LoginForm;
