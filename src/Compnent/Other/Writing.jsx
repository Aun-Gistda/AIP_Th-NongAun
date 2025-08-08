import { Box, CircularProgress, Typography } from "@mui/material";

const Writing = () => {
  return (
    <Box
      className = "writing"
      position="fixed"
      top={0}
      left={0}
      width="100vw"
      height="100vh"
      display="flex"
      flexDirection="column"
      alignItems="center"
      justifyContent="center"
      zIndex={9999}
      bgcolor="rgba(255,255,255,0.8)"
    >
      <CircularProgress 
        size={48} 
        thickness={4}
        sx={{ color: '#0756A4' }}
      />
      <Typography 
        variant="body1"
        color="text.secondary"
        textAlign="center"
        mt={2}
        sx={{color: "#0756A4"}}
      >
        กำลังเตรียมภาพ กรุณารอสักครู่...
      </Typography>
    </Box>
  );
};

export default Writing;
