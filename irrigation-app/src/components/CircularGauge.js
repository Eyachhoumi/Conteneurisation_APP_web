import React from 'react';
import { CircularProgressbar, buildStyles } from 'react-circular-progressbar';
import 'react-circular-progressbar/dist/styles.css';
import { Typography, Box } from '@mui/material';

const CircularGauge = ({ value, label, color, unit = '%' }) => {
  return (
    <Box sx={{ textAlign: 'center', m: 2 }}>
      <Box sx={{ width: 120, height: 120, margin: 'auto' }}>
        <CircularProgressbar
          value={value}
          text={`${value}${unit}`}
          styles={buildStyles({
            pathColor: color,
            textColor: '#333',
            trailColor: '#eee',
          })}
        />
      </Box>
      <Typography variant="h6" sx={{ mt: 1, fontWeight: 'bold' }}>
        {label}
      </Typography>
    </Box>
  );
};

export default CircularGauge;