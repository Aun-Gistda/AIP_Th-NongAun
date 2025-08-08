import React, { useRef, useState } from "react";
import {
  Stack,
  Typography,
  TextField,
  Checkbox,
  FormControlLabel,
  Button,
  Link,
  Box,
  LinearProgress,
  Popover,
  IconButton,
  InputAdornment,
} from "@mui/material";
import {
  Eye,
  EyeOff,
} from "lucide-react";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import { MenuItem } from "@mui/material";

const inputStyle = {
  "& .MuiOutlinedInput-root": {
    borderRadius: "20px",
    "& fieldset": {
      borderColor: "#0756A4",
      borderWidth: "2px",
    },
    "&:hover fieldset": {
      borderColor: "#0756A4",
    },
    "&.Mui-focused fieldset": {
      borderColor: "#0756A4",
    },
  },
};

const calculatePasswordStrength = (password) => {
  let score = 0;
  if (password.length >= 8) score += 25;
  if (/[a-z]/.test(password)) score += 15;
  if (/[A-Z]/.test(password)) score += 20;
  if (/\d/.test(password)) score += 20;
  if (/[@$!%*?#&]/.test(password)) score += 20;
  return Math.min(score, 100);
};

const getStrengthColor = (score) => {
  if (score < 40) return "#d32f2f";
  if (score < 60) return "#f57c00";
  if (score < 80) return "#fbc02d";
  return "#388e3c";
};

const getStrengthLabel = (score) => {
  if (score < 40) return "อ่อนมาก";
  if (score < 60) return "ปานกลาง";
  if (score < 80) return "ดี";
  return "แข็งแรง";
};

const RegisterForm = ({ setIsRegistering }) => {
  const [errors, setErrors] = useState({});
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [strength, setStrength] = useState(0);
  const [passwordFocused, setPasswordFocused] = useState(false);
  const [anchorEl, setAnchorEl] = useState(null);
  const [showPassword, setShowPassword] = useState(false);

  const registerRefs = {
    firstName: useRef(),
    lastName: useRef(),
    email: useRef(),
    username: useRef(),
    organization: useRef(),
    department: useRef(),
    division: useRef(),
    section: useRef(),
    employeeId: useRef(),
    purpose: useRef(),
    acceptedTerms: useRef(false),
  };

  const handlePasswordFocus = (event) => {
    setPasswordFocused(true);
    setAnchorEl(event.currentTarget);
  };

  const handlePasswordBlur = () => {
    setTimeout(() => setPasswordFocused(false), 200);
  };

  const handlePasswordChange = (e) => {
    const value = e.target.value;
    setPassword(value);
    const score = calculatePasswordStrength(value);
    setStrength(score);

    if (confirmPassword && value !== confirmPassword) {
      setPasswordError("รหัสผ่านไม่ตรงกัน");
    } else {
      setPasswordError("");
    }
  };

  const handleConfirmPasswordChange = (e) => {
    const value = e.target.value;
    setConfirmPassword(value);
    if (password && value !== password) {
      setPasswordError("รหัสผ่านไม่ตรงกัน");
    } else {
      setPasswordError("");
    }
  };

  const submitRegisterToAPI = async (formData) => {
    const payload = {
      username: formData.username,
      password: formData.password,
      name: formData.firstName,
      surname: formData.lastName,
      email: formData.email,
      department: formData.department,
      division: formData.division,
      section: formData.section,
      remarked: formData.purpose,
      staffid: formData.employeeId,
    };

    try {
      const response = await fetch("/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const result = await response.json();

      if (!response.ok) {
        alert(result.message || "เกิดข้อผิดพลาดในการลงทะเบียน");
      } else {
        alert("ลงทะเบียนสำเร็จ!");
        setIsRegistering(false);
      }
    } catch (error) {
      console.error("API error:", error);
      alert("ไม่สามารถเชื่อมต่อกับเซิร์ฟเวอร์ได้");
    }
  };

  const handleRegister = () => {
    const newErrors = {};
    const data = {};

    for (const key in registerRefs) {
      if (key === "acceptedTerms") {
        data[key] = registerRefs[key].current.checked;
        if (!data[key]) {
          newErrors.acceptedTerms = "คุณต้องยอมรับเงื่อนไข";
        }
      } else {
        data[key] = registerRefs[key].current.value.trim();
        if (!data[key]) newErrors[key] = "**จำเป็นต้องกรอก";
      }
    }

    data.password = password;
    data.confirmPassword = confirmPassword;

    if (!password || !confirmPassword) {
      newErrors.password = "จำเป็นต้องกรอก";
      newErrors.confirmPassword = "จำเป็นต้องกรอก";
    } else if (password !== confirmPassword) {
      newErrors.confirmPassword = "รหัสผ่านไม่ตรงกัน";
    } else if (strength < 60) {
      newErrors.password = "รหัสผ่านยังไม่ปลอดภัยเพียงพอ";
    }

    setErrors(newErrors);
    if (Object.keys(newErrors).length === 0 && !passwordError) {
      submitRegisterToAPI(data);
    }
  };
  const selectOptions = {
    department: ["กองเทคโนโลยีสารสนเทศ", "กองบริหารกลาง", "กองพัสดุ"],
    division: ["ฝ่ายบริหารระบบ", "ฝ่ายพัฒนาโปรแกรม", "ฝ่ายสนับสนุน"],
    section: ["ส่วน A", "ส่วน B", "ส่วน C"],
  };
  const [purposeText, setPurposeText] = useState("");


  return (
    <>
      <Button
        startIcon={<ArrowBackIcon />}
        onClick={() => setIsRegistering(false)}
        sx={{ mb: 2, alignSelf: "flex-start", color: "#0756A4" }}
      >
        ย้อนกลับไปหน้าล็อกอิน
      </Button>

      <Box mb={2} sx={{ textAlign: "center" }}>
        <Typography variant="h6" fontWeight="bold">
          ลงทะเบียนเข้าสู่ระบบ
        </Typography>
        <Typography fontSize={14}>สร้างบัญชีผู้ใช้งาน</Typography>
      </Box>

      <Stack spacing={2}>
        {/* ชื่อ - นามสกุล */}
        <Stack direction="row" spacing={2}>
          {["firstName", "lastName"].map((field) => (
            <Stack spacing={1} flex={1} key={field}>
              <Typography fontSize={14} fontWeight="medium" color="#0756A4">
                {field === "firstName" ? "ชื่อ" : "นามสกุล"}
              </Typography>
              <TextField
                placeholder={`ระบุ${field === "firstName" ? "ชื่อ" : "นามสกุล"}`}
                fullWidth
                inputRef={registerRefs[field]}
                error={!!errors[field]}
                helperText={errors[field]}
                sx={inputStyle}
              />
            </Stack>
          ))}
        </Stack>


        {/* Email และ Username @aerothai.co.th */}
        {[
          { label: "อีเมล", field: "email", placeholder: "ชื่ออีเมล" },
        ].map(({ label, field, placeholder }) => (
          <Stack spacing={1} key={field}>
            <Stack direction="row" alignItems="center" spacing={1}>
              <Typography fontSize={14} fontWeight="medium" color="#0756A4">
                {label}
              </Typography>
            </Stack>
            <Stack direction="row" alignItems="center" spacing={1}>
              <TextField
                placeholder={placeholder}
                fullWidth
                inputRef={registerRefs[field]}
                error={!!errors[field]}
                helperText={errors[field]}
                sx={inputStyle}
                onChange={(e) => {
                  const value = e.target.value.trim();
                  const fullEmail = value ? `${value}@aerothai.co.th` : "";
                  // สมมุติว่าใช้ setValue จาก react-hook-form เพื่อเก็บค่าเต็ม
                  setValue(field, fullEmail);
                }}
                InputProps={{
                  endAdornment: (
                    <InputAdornment position="end">
                      @aerothai.co.th
                    </InputAdornment>
                  ),
                }}
              />
            </Stack>
          </Stack>
        ))}


        {[
          { label: "Username", field: "username", placeholder: "ชื่อผู้ใช้งาน" },
        ].map(({ label, field, placeholder }) => (
          <Stack spacing={1} key={field}>
            <Stack direction="row" alignItems="center" spacing={1}>
              <Typography fontSize={14} fontWeight="medium" color="#0756A4">
                {label}
              </Typography>
            </Stack>
            <TextField
              placeholder={placeholder}
              fullWidth
              inputRef={registerRefs[field]}
              error={!!errors[field]}
              helperText={errors[field]}
              sx={inputStyle}
            />
          </Stack>
        ))}

        {/* รหัสผ่าน */}
        <Stack spacing={1}>
          <Stack direction="row" alignItems="center" spacing={1}>
            <Typography fontSize={14} fontWeight="medium" color="#0756A4">
              รหัสผ่าน
            </Typography>
          </Stack>
          <TextField
            type={showPassword ? "text" : "password"}
            placeholder="สร้างรหัสผ่าน"
            fullWidth
            value={password}
            onFocus={handlePasswordFocus}
            onBlur={handlePasswordBlur}
            onChange={handlePasswordChange}
            error={!!errors.password}
            helperText={errors.password}
            sx={inputStyle}
            InputProps={{
              endAdornment: (
                <IconButton onClick={() => setShowPassword((prev) => !prev)} edge="end">
                  {showPassword ? <EyeOff color="#0756A4" /> : <Eye color="#0756A4" />}
                </IconButton>
              ),
            }}
          />
        </Stack>

        {/* Password Strength Popover */}
        <Popover
          open={passwordFocused}
          anchorEl={anchorEl}
          onClose={() => setPasswordFocused(false)}
          anchorOrigin={{ vertical: "bottom", horizontal: "left" }}
          disableRestoreFocus
          disableAutoFocus
          PaperProps={{
            onMouseDown: (e) => e.stopPropagation(),
            sx: { p: 2, width: 300, borderRadius: "10px" },
          }}
        >
          <Stack spacing={1}>
            <Typography fontSize={14} fontWeight={600}>
              ความปลอดภัยของรหัสผ่าน: {getStrengthLabel(strength)} ({strength}%)
            </Typography>
            <LinearProgress
              variant="determinate"
              value={strength}
              sx={{
                height: 8,
                borderRadius: 10,
                backgroundColor: "#eee",
                "& .MuiLinearProgress-bar": {
                  backgroundColor: getStrengthColor(strength),
                },
              }}
            />
            <Typography variant="caption" color="textSecondary">
              • อย่างน้อย 8 ตัวอักษร<br />
              • ต้องมีอักษรตัวใหญ่-เล็ก ตัวเลข และอักขระพิเศษ
            </Typography>
          </Stack>
        </Popover>

        {/* ยืนยันรหัสผ่าน */}
        <Stack spacing={1}>
          <Stack direction="row" alignItems="center" spacing={1}>
            <Typography fontSize={14} fontWeight="medium" color="#0756A4">
              ยืนยันรหัสผ่าน
            </Typography>
          </Stack>
          <TextField
            type="password"
            placeholder="ยืนยันรหัสผ่าน"
            fullWidth
            value={confirmPassword}
            onChange={handleConfirmPasswordChange}
            error={!!errors.confirmPassword || !!passwordError}
            helperText={errors.confirmPassword || passwordError}
            sx={inputStyle}
          />
        </Stack>

        {/* ข้อมูลอื่น ๆ */}
        {[
          { label: "สังกัด", field: "department", placeholder: "" },
          { label: "ฝ่าย / สำนัก", field: "division", placeholder: "กอง" },
          { label: "กลุ่มงาน / ศูนย์ / กอง", field: "section", placeholder: "ฝ่าย" },

        ].map(({ label, field, placeholder }) => (
          <Stack spacing={1} key={field}>
            <Stack direction="row" alignItems="center" spacing={1}>
              <Typography fontSize={14} fontWeight="medium" color="#0756A4">
                {label}
              </Typography>
            </Stack>

            <TextField
              select={!!selectOptions[field]} // ✅ ถ้ามี options ถือว่าเป็น drop-down
              placeholder={placeholder}
              fullWidth
              inputRef={registerRefs[field]}
              error={!!errors[field]}
              helperText={errors[field]}
              sx={inputStyle}
            >
              {selectOptions[field]?.map((option) => (
                <MenuItem key={option} value={option}>
                  {option}
                </MenuItem>
              ))}
            </TextField>
          </Stack>
        ))}

        {/* กรอกรหัสพนักงาน */}
        <Stack spacing={1}>
          <Typography fontSize={14} fontWeight="medium" color="#0756A4">
            รหัสพนักงาน
          </Typography>

          <TextField
            type="text"
            placeholder="กรอกรหัสพนักงาน 5 หลัก"
            fullWidth
            inputRef={registerRefs.employeeId}
            error={!!errors.employeeId}
            helperText={errors.employeeId}
            sx={inputStyle}
            inputProps={{
              maxLength: 5,
              inputMode: "numeric", // mobile จะแสดงแป้นพิมพ์ตัวเลข
              pattern: "[0-9]*"
            }}
            onInput={(e) => {
              // กรองเฉพาะตัวเลข
              e.target.value = e.target.value.replace(/[^0-9]/g, "").slice(0, 5);
            }}
          />
        </Stack>
        {/* // จุดประสงค์การใช้งานระบบ (เขียนได้ยาว) */}
        <Stack spacing={1}>
          <Stack direction="row" alignItems="center" spacing={1}>

            <Typography fontSize={14} fontWeight="medium" color="#0756A4">
              วัตถุประสงค์การใช้งานระบบ
            </Typography>
          </Stack>

          <TextField
            multiline
            minRows={4}
            value={purposeText}
            onChange={(e) => {
              const value = e.target.value.slice(0, 250); // ป้องกันเกิน 250 ตัว
              setPurposeText(value);
            }}
            inputRef={registerRefs.purpose}
            fullWidth
            placeholder="กรุณาระบุวัตถุประสงค์ เช่น การใช้ข้อมูลเพื่อวิเคราะห์ในพื้นที่รับผิดชอบ"
            error={!!errors.purpose}
            helperText={
              errors.purpose ? (
                errors.purpose
              ) : (
                `${purposeText.length}/250`
              )
            }
            inputProps={{
              maxLength: 250,
            }}
            sx={{
              ...inputStyle,
              "& .MuiInputBase-input": {
                fontSize: "0.95rem",
              },
            }}
          />

        </Stack>


        {/* ปุ่มลงทะเบียน */}
        <Box sx={{ display: "flex", justifyContent: "center" }}>
          <Button
            variant="contained"
            onClick={handleRegister}
            sx={{
              fontSize: "16px",
              width: 200,
              bgcolor: "#0756A4",
              borderRadius: "15px",
              "&:hover": { bgcolor: "#064a91" },
            }}
          >
            ลงทะเบียน
          </Button>
        </Box>

        {/* ลิงก์กลับเข้าสู่ระบบ */}
        <Typography align="center" variant="body2">
          มีบัญชีผู้ใช้อยู่แล้วใช่ไหม?{" "}
          <Link
            component="button"
            underline="hover"
            onClick={() => setIsRegistering(false)}
            sx={{ color: "#0756A4", fontWeight: 500 }}
          >
            เข้าสู่ระบบ
          </Link>
        </Typography>
      </Stack>
    </>
  );
};

export default RegisterForm;
