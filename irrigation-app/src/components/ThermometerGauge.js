// Créez un nouveau fichier MetricCard.jsx
import React from 'react';
import { Box, Typography, Chip,Paper } from '@mui/material';
import { WbSunny, Opacity, Cloud, LocalDrink,Spa,Grain } from '@mui/icons-material';

const icons = {
  temperature: WbSunny,
  soil: Opacity,
  air: Cloud,
  water: LocalDrink,
  rain: Grain,
  irrigation: Spa
};

const MetricCard = ({ type, value, unit, min = 0, max = 100,status  }) => {
  const Icon = icons[type];
  const percentage = ((value - min) / (max - min)) * 100;
  const colors = {
    temperature: ['#ff9a00', '#ff3d00'],
    soil: ['#4CAF50', '#2E7D32'],
    air: ['#42a5f5', '#1976d2'],
    water: ['#00bcd4', '#00838f'],
    rain: ['#64b5f6', '#1976d2'],
    irrigation: ['#81c784', '#2E7D32']
  };
  const titles = {
    temperature: 'Température Air',
    soil: 'Humidité Sol',
    air: 'Humidité Air',
    water: 'Consommation Eau',
    rain: 'État Pluie',
  };
  return (
    <Paper sx={{
      p: 2,
      height: '100%',
      borderRadius: 3,
      background: 'linear-gradient(145deg, #ffffff, #f5f5f5)',
      boxShadow: 3,
      position: 'relative',
      overflow: 'hidden',
      transition: 'transform 0.3s',
      '&:hover': {
        transform: 'translateY(-5px)'
      }
    }}>
      <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
        <Icon sx={{ 
          fontSize: 32,
          color: colors[type][1],
          mr: 1.5 
        }}/>
        <Typography variant="h6" sx={{ 
          fontWeight: 600,
          color: '#424242'
        }}>
          {titles[type]}
        </Typography>
      </Box>

      {status ? (
        <Box sx={{ textAlign: 'center', py: 2 }}>
          <Chip
            label={value}
            sx={{
              fontSize: '1.5rem',
              padding: '20px 15px',
              background: `linear-gradient(45deg, ${colors[type][0]}, ${colors[type][1]})`,
              color: 'white'
            }}
          />
        </Box>
      ) : (
        <>
          <Typography variant="h3" sx={{ 
            fontWeight: 800,
            textAlign: 'center',
            mb: 2,
            background: `linear-gradient(45deg, ${colors[type][0]}, ${colors[type][1]})`,
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent'
          }}>
            {value}{unit}
          </Typography>

          <Box sx={{ 
            height: 12,
            bgcolor: '#eeeeee',
            borderRadius: 6,
            overflow: 'hidden',
            position: 'relative'
          }}>
            <Box sx={{
              width: `${percentage}%`,
              height: '100%',
              background: `linear-gradient(90deg, ${colors[type][0]}, ${colors[type][1]})`,
              transition: 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)',
              boxShadow: 1
            }}/>
          </Box>

          <Box sx={{ 
            display: 'flex',
            justifyContent: 'space-between',
            mt: 1,
            px: 0.5
          }}>
            <Typography variant="caption" sx={{ color: '#757575' }}>
              {min}{unit}
            </Typography>
            <Typography variant="caption" sx={{ color: '#757575' }}>
              {max}{unit}
            </Typography>
          </Box>
        </>
      )}

      <Box sx={{
        position: 'absolute',
        top: -20,
        right: -20,
        width: 80,
        height: 80,
        bgcolor: 'rgba(255,255,255,0.15)',
        borderRadius: '50%'
      }}/>
    </Paper>
  );
};

export default MetricCard;