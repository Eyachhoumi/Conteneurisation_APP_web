{/*
import CircularGauge from '../components/CircularGauge';
import React, { useState, useEffect } from 'react';
import { Box, Typography, Input , Chip , Button } from '@mui/material';

import { getWaterConsumption, saveSettings } from '../services/api';

const Settings = () => {
  const [pumps, setPumps] = useState([]);
  const [modifiedValues, setModifiedValues] = useState({});

  useEffect(() => {
    const loadSettings = async () => {
      const response = await getWaterConsumption();
      // Vérifier la structure de la réponse
      console.log("API Response:", response); 
  
      // Solution 1: Si la réponse contient un tableau dans une propriété (ex: data.pumps)
      const data = response.pumps || response;
      const initialPumps = [
        { id: 1, name: 'Pompe Principale', consumption: 0 },
        { id: 2, name: 'Pompe Secondaire', consumption: 0 },
        { id: 3, name: 'Pompe de Secours', consumption: 0 }
      ];
      const merged = initialPumps.map(pump => ({
        ...pump,
        consumption: data.find(p => p.id === pump.id)?.consumption || 0
      }));
      setPumps(merged);
    };
    loadSettings();
  }, []);

   const handleInputChange = (id, value) => {
    setModifiedValues(prev => ({
      ...prev,
      [id]: Math.max(0, Number(value)) // Garder la valeur modifiée temporairement
    }));
  };

  const handleSave = async (id) => {
    const updatedPumps = pumps.map(pump => 
      pump.id === id ? { ...pump, consumption: modifiedValues[id] ?? pump.consumption } : pump
    );
    
    setPumps(updatedPumps);
    await saveSettings(updatedPumps);
    setModifiedValues(prev => ({ ...prev, [id]: undefined })); // Réinitialiser la modification
  };

  return (
    <Box sx={{
      p: 3,
      maxWidth: '1800px',
      margin: '0 auto',
      minHeight: '100vh'
    }}>
      <Typography variant="h3" sx={{ 
        textAlign: 'center', 
        mb: 4,
        fontWeight: 'bold',
        color: '#2c3e50'
      }}>
        Gestion des Pompes
      </Typography>

      <Box sx={{
        display: 'flex',
        flexDirection: { xs: 'column', sm: 'row' },
        flexWrap: { xs: 'nowrap', sm: 'wrap' },
        gap: 3,
        overflowX: { xs: 'auto', md: 'visible' },
        pb: 2,
        '&::-webkit-scrollbar': {
          height: '8px',
        },
        '&::-webkit-scrollbar-thumb': {
          backgroundColor: 'primary.main',
          borderRadius: '4px',
        }
      }}>
       {pumps.map((pump) => (
          <Box key={pump.id} >
            <Chip 
              label={pump.name}
              sx={{ 
                mb: 2,
                width: '100%',
                fontWeight: 'bold',
                fontSize: '1.1rem',
                bgcolor: 'primary.light',
                color: 'primary.contrastText'
              }}
            />

            

            <Box sx={{ height: 200 }}>
              <CircularGauge
                value={pump.consumption}
                label="Consommation (L/min)"
                ranges={{
                  green: [80, 150],
                  yellow: [30, 80],
                  red: [0, 30]
                }}
              />
            </Box>

            <Input
        fullWidth
        type="number"
        value={modifiedValues[pump.id] !== undefined ? modifiedValues[pump.id] : pump.consumption}
        onChange={(e) => handleInputChange(pump.id, e.target.value)}
        sx={{ 
          mt: 2,
          '& input': {
            textAlign: 'center',
            fontSize: '1.2rem',
            py: 1
          }
        }}
        inputProps={{
          min: 0,
          max: 150,
          step: 1
        }}
      />

      <Button 
        variant="contained" 
        color="primary"
        onClick={() => handleSave(pump.id)}
        sx={{ 
          mt: 2,
          width: '100%',
          fontWeight: 'bold',
          textTransform: 'uppercase'
        }}
        disabled={modifiedValues[pump.id] === undefined}
      >
        Enregistrer
      </Button>

          </Box>
        ))}
      </Box>
    </Box>
  );
};




export default Settings; */}
