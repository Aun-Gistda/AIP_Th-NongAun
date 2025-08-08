import React, { useContext } from 'react';
import { Dialog, DialogTitle, DialogContent, IconButton, Box, Typography } from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import { LegendsContext2D } from '../Compnent/2D/LegendsContext2D';


const LegendPopup = ({ open, onClose }) => {
  const { activeLegends } = useContext(LegendsContext2D);

  return (
    <Dialog
  open={open}
  onClose={onClose}
  maxWidth="xs"
  fullWidth
  PaperProps={{
    sx: {
      borderRadius: 3,
      boxShadow: '0 8px 24px rgba(0,0,0,0.2)',
      // bgcolor: '#f0f2ff',
      px: 2,
      pt: 2,
      pb: 3,
    },
  }}
>
  <DialogTitle
    sx={{
      bgcolor: '#0756A4',
      color: 'white',
      fontWeight: 'bold',
      fontSize: '1.25rem',
      position: 'relative',
      pb: 1.5,
      borderRadius: '12px 12px 0 0',
      userSelect: 'none',
    }}
  >
    คำอธิบายสัญลักษณ์
    <IconButton
      onClick={onClose}
      sx={{
        position: 'absolute',
        right: 8,
        top: 8,
        color: 'white',
        bgcolor: 'rgba(255,255,255,0.2)',
        '&:hover': { bgcolor: 'rgba(255,255,255,0.35)' },
        width: 36,
        height: 36,
      }}
      aria-label="close"
    >
      <CloseIcon fontSize="small" />
    </IconButton>
  </DialogTitle>

  <DialogContent sx={{ mt: 1, maxHeight: '60vh', overflowY: 'auto' }}>
    {activeLegends.length > 0 ? (
      activeLegends.map(({ name, legend }, index) => (
        <Box
          key={index}
          sx={{
            mb: 3,
            p: 1.5,
            borderRadius: 2,
            boxShadow: '0 1px 6px rgba(0,0,0,0.1)',
            bgcolor: 'white',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
          }}
        >
          <Typography
            variant="subtitle1"
            sx={{ mb: 1, fontWeight: 600, color: '#3f51b5' }}
          >
            {name}
          </Typography>

          {legend ? (
            <Box
              component="img"
              src={legend}
              alt={`${name} legend`}
              sx={{
                width: '100%',
                maxHeight: 120,
                objectFit: 'contain',
                borderRadius: 1,
                boxShadow: '0 2px 8px rgba(0,0,0,0.15)',
              }}
            />
          ) : (
            <Typography variant="body2" color="text.secondary">
              ไม่พบรูป legend
            </Typography>
          )}
        </Box>
      ))
    ) : (
      <Typography
        variant="body2"
        color="text.secondary"
        sx={{ textAlign: 'center', mt: 4 }}
      >
        ไม่มีข้อมูลที่แสดงผล
      </Typography>
    )}
  </DialogContent>
</Dialog>

  );
};

export default LegendPopup;
