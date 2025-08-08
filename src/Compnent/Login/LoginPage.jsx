import React, { useState } from "react";
import { Box, Paper, Typography, Stack, Container, } from "@mui/material";
import LoginForm from "./LoginForm";
import RegisterForm from "./RegisterForm";
import { AnimatePresence, motion } from "framer-motion";

function LoginPage() {
  const [isRegistering, setIsRegistering] = useState(false);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);

  const handleLogin = () => {
    console.log("Login", { username, password });
  };

  const [direction, setDirection] = useState(1); // +1 = ซ้าย→ขวา, -1 = ขวา→ซ้าย

  const slideVariants = {
    enter: (direction) => ({
      x: direction > 0 ? "100%" : "-100%",
      opacity: 0,
    }),
    center: {
      x: 0,
      opacity: 1,
    },
    exit: (direction) => ({
      x: direction > 0 ? "-100%" : "100%",
      opacity: 0,
    }),
  };

  return (
    <Container maxWidth="xl">
      <Box sx={{ display: "flex", minHeight: "100vh" }}>
        <Box sx={{ flex: 7, display: { xs: "none", md: "block" }, p: 2 }}>
          <Box sx={{ width: "100%", height: "100%", overflow: "hidden" }}>
            <img
              src="/assets/img/login.png"
              alt="login"
              style={{
                width: "100%",
                height: "100%",
                objectFit: "cover",
                borderRadius: "15px",
              }}
              loading="lazy"
            />
          </Box>
        </Box>

        {/* Form ขวา scroll ได้ */}
        <Box
          component={Paper}
          elevation={0}
          square
          sx={{
            flex: { xs: 12, md: 5 },
            width: "100%",
            height: "100vh", // ให้เต็มจอ
            overflowY: "auto", // ✅ scroll ได้
            display: "flex",
            flexDirection: "column",
          }}
        >
          {/* Header logo GISTDA อยู่ด้านบน */}
          <Box
            sx={{
              p: 4,
              position: "sticky", // ✅ อยู่กับที่
              top: 0, // ✅ ติดบนจอ
              zIndex: 10, // ✅ อยู่บนสุด
              bgcolor: "#fff", // ✅ ป้องกัน text ซ้อนเวลาสกอลล์
              // borderBottom: "1px solid #e0e0e0", // (optional) แสดงขอบล่าง555
            }}
          >
            <Stack direction="row" spacing={2} alignItems="center">
              <Box
                component="img"
                src="/assets/img/logo/AIPLogo.png"
                alt="AIP Logo"
                sx={{ height: 45 }}
              />
              <Box
                component="img"
                src="/assets/img/logo/GISTDA_LOGO.png"
                alt="GISTDA Logo"
                sx={{ height: 45 }}
              />
              <Typography
                sx={{
                  fontWeight: "bold",
                  color: "#0756A4",
                  fontSize: "14px",
                  borderLeft: "2px solid #0756A4",
                  pl: 2,
                }}
              >
                ระบบให้บริการข้อมูลภูมิสารสนเทศพื้นฐาน <br />
                ด้านการเดินอากาศผ่านระบบเครือข่าย
              </Typography>
            </Stack>
          </Box>

          {/* ฟอร์มตรงนี้เลื่อนได้ทั้งหมด */}
          <Box
            sx={{
              flex: 1,
              px: 6,
              py: 2,
              display: "flex",
              flexDirection: "column",
              justifyContent: "center",
            }}
          >
            <AnimatePresence mode="wait" custom={direction}>
              <motion.div
                key={isRegistering ? "register" : "login"}
                custom={direction}
                variants={slideVariants}
                initial="enter"
                animate="center"
                exit="exit"
                transition={{ duration: 0.4 }}
              >
                {isRegistering ? (
                  <RegisterForm
                    setIsRegistering={() => {
                      setDirection(-1); // ขวา → ซ้าย
                      setIsRegistering(false);
                    }}
                  />
                ) : (
                  <LoginForm
                    username={username}
                    setUsername={setUsername}
                    password={password}
                    setPassword={setPassword}
                    showPassword={showPassword}
                    setShowPassword={setShowPassword}
                    rememberMe={rememberMe}
                    setRememberMe={setRememberMe}
                    handleLogin={handleLogin}
                    setIsRegistering={() => {
                      setDirection(1); // ซ้าย → ขวา
                      setIsRegistering(true);
                    }}
                  />
                )}
              </motion.div>
            </AnimatePresence>
          </Box>
        </Box>
      </Box>
    </Container>
  );
}

export default LoginPage;
