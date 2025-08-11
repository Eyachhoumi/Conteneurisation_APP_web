import React, { useState } from 'react';
import { 
  Box, Typography, Grid, Accordion, AccordionSummary, AccordionDetails, 
  Switch, Button, TextField, Slider, FormControlLabel
} from '@mui/material';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { fr } from 'date-fns/locale';
import { Save as SaveIcon } from '@mui/icons-material';
import { Plumbing, Opacity, Devices } from '@mui/icons-material';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import { db, setDoc, doc, addDoc, collection } from '../firebase-config';
import { useDevices } from './DevicesContext';
import { deleteField, updateDoc } from 'firebase/firestore';

const AutoProgramming = () => {
  const [expanded, setExpanded] = useState(null);
  const {  updateAutomationSettings } = useDevices();

  const [devices, setDevices] = useState([
    { 
      id: 1, 
      name: "Système N°1",
      enabled: false,
      pumps: [
        { 
          id: 1, 
          name: "Pompe 1", 
          enabled: false, 
          startDate: new Date(), 
          duration: 30, 
          valves: [
            { id: 1, enabled: false, startDate: new Date(), duration: 30 },
          ] 
        },
        
      ]
    },
    { 
      id: 2, 
      name: "Système N°2",
      enabled: false,
      pumps: [
        { 
          id: 1, 
          name: "Pompe 1", 
          enabled: false, 
          startDate: new Date(), 
          duration: 30, 
          valves: [
            { id: 1, enabled: false, startDate: new Date(), duration: 30 },
            { id: 2, enabled: false, startDate: new Date(), duration: 30 }
          ] 
        },
        { 
          id: 2, 
          name: "Pompe 2", 
          enabled: false, 
          startDate: new Date(), 
          duration: 30, 
          valves: [
            { id: 3, enabled: false, startDate: new Date(), duration: 30 },
            { id: 4, enabled: false, startDate: new Date(), duration: 30 }
          ] 
        }
      ]
    },
    { 
      id: 3, 
      name: "Système N°3",
      enabled: false,
      pumps: [
        { 
          id: 1, 
          name: "Pompe 1", 
          enabled: false, 
          startDate: new Date(), 
          duration: 30, 
          valves: [
            { id: 1, enabled: false, startDate: new Date(), duration: 30 },
            { id: 2, enabled: false, startDate: new Date(), duration: 30 }
          ] 
        },
        { 
          id: 2, 
          name: "Pompe 2", 
          enabled: false, 
          startDate: new Date(), 
          duration: 30, 
          valves: [
            { id: 3, enabled: false, startDate: new Date(), duration: 30 },
            { id: 4, enabled: false, startDate: new Date(), duration: 30 }
          ] 
        }
      ]
    },
  ]);

  const handleAccordionChange = (panel) => (event, isExpanded) => {
    setExpanded(isExpanded ? panel : false);
  };

  const handlePumpDurationChange = (deviceId, pumpId, duration) => {
    setDevices(devices.map(device => 
      device.id === deviceId ? {
        ...device,
        pumps: device.pumps.map(pump =>
          pump.id === pumpId ? { ...pump, duration: Math.max(0, duration) } : pump
        )
      } : device
    ));
  };

  const handleValveDurationChange = (deviceId, pumpId, valveId, duration) => {
    setDevices(devices.map(device => 
      device.id === deviceId ? {
        ...device,
        pumps: device.pumps.map(pump =>
          pump.id === pumpId ? {
            ...pump,
            valves: pump.valves.map(valve =>
              valve.id === valveId ? { ...valve, duration: Math.max(0, duration) } : valve
            )
          } : pump
        )
      } : device
    ));
  };



  const togglePump = (deviceId, pumpId) => {
    setDevices(devices.map(device => 
      device.id === deviceId ? {
        ...device, 
        pumps: device.pumps.map(pump => 
          pump.id === pumpId ? { ...pump, enabled: !pump.enabled } : pump
        )
      } : device
    ));
  };

  const toggleValve = (deviceId, pumpId, valveId) => {
    setDevices(devices.map(device => 
      device.id === deviceId ? {
        ...device, 
        pumps: device.pumps.map(pump => 
          pump.id === pumpId ? {
            ...pump,
            valves: pump.valves.map(valve => 
              valve.id === valveId ? { ...valve, enabled: !valve.enabled } : valve
            )
          } : pump
        )
      } : device
    ));
  };

const saveSystem1State = async () => {
  try {
    const system1 = devices.find(device => device.id === 1);
    if (!system1) return;

    const pump = system1.pumps[0];
    const valve = pump.valves[0];

    const systemRef = doc(db, 'controlSystems', 'system1');

    // Supprimer le champ threshold avant de le réécrire
    await updateDoc(systemRef, {
      threshold: deleteField()
    });

    const dataToSave = {
      controlMode: false,
      pumpAuto: pump.enabled,
      valveAuto: valve.enabled,
      pumpDuration: pump.duration || 0,      // <= Ajouté ici
      valveDuration: valve.duration || 0,    // <= Ajouté ici
      threshold: {
        [`device_${system1.id}`]: system1.automation?.threshold || 40
      }
    };

    await setDoc(systemRef, dataToSave, { merge: true });

    alert('Mode automatique sauvegardé !');
  } catch (error) {
    console.error('Erreur:', error);
    alert(error.message);
  }
};


  const saveAllSchedules = async () => {
   try {
    const serializedDevices = devices.map(device => ({
      ...device,
      automation: {
        enabled: device.automation?.enabled || false,
        threshold: device.automation?.threshold || 40,
        // Ajouter la durée d'activation
        duration: device.pumps.reduce((acc, pump) => acc + pump.duration, 0) 
      },
      pumps: device.pumps.map(pump => ({
        ...pump,
        startDate: pump.startDate.toISOString(),
        valves: pump.valves.map(valve => ({
          ...valve,
          startDate: valve.startDate.toISOString()
        }))
      }))
    }));
  
      const dataToSave = {
        timestamp: new Date().toISOString(),
        type: 'automatic',
        devices: serializedDevices,
        threshold: devices.reduce((acc, device) => ({
          ...acc,
          [`device_${device.id}`]: device.automation?.threshold || 40 // Valeur par défaut
        }), {})
      };
  
      await addDoc(collection(db, 'schedules'), dataToSave);
      alert('Sauvegarde automatique réussie !');
    } catch (error) {
      console.error('Erreur:', error);
      alert(error.message);
    }
  };

  const handleThresholdChange = (deviceId, newValue) => {
    // Empêcher les valeurs non numériques
    if (typeof newValue !== 'number' || newValue < 0 || newValue > 100) return;
    
    updateAutomationSettings(deviceId, { threshold: newValue });
    
    setDevices(prevDevices => 
      prevDevices.map(device => 
        device.id === deviceId ? {
          ...device,
          automation: {
            ...(device.automation || { enabled: false }),
            threshold: newValue
          }
        } : device
      )
    );
  };



  const toggleAutomation = (deviceId) => {
    setDevices(devices.map(device => {
      if (device.id === deviceId) {
        // Vérifie si l'automatisation existe, sinon l'initialise
        const updatedAutomation = device.automation ? { 
          ...device.automation, 
          enabled: !device.automation.enabled 
        } : { enabled: true };  // Si 'automation' est undefined, on l'initialise avec enabled: true
  
        return { 
          ...device, 
          automation: updatedAutomation 
        };
      }
      return device;
    }));
  };
  
  return (
    <LocalizationProvider dateAdapter={AdapterDateFns} adapterLocale={fr}>
      <Box sx={{ p: 4 }}>
        <Typography variant="h3" sx={{ textAlign: 'center', mb: 6, fontWeight: 'bold', color: '#34495e' }}>
          Activation Automatique
        </Typography>

        <Grid container spacing={4} justifyContent="center">
          {devices.map((device) => (
            <Grid item xs={12} key={device.id}>
              <Accordion 
                expanded={expanded === device.id}
                onChange={handleAccordionChange(device.id)}
                elevation={6}
                sx={{ borderRadius: 3, backgroundColor: '#f8f9fa' }}
              >
                <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                   {/* En-tête de l'appareil */}
                   <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                      <Typography variant="h5" sx={{ display: 'flex', alignItems: 'center', fontSize: '1.3rem' }}>
                        <Devices fontSize="small" sx={{ mr: 0.5 }} />
                        <span style={{ whiteSpace: 'nowrap' }}>{device.name}</span>
                      </Typography>
                      <Switch
                        checked={device.automation?.enabled || false}
                        onChange={() => toggleAutomation(device.id)}
                      />
                    </Box>
                </AccordionSummary>

                <AccordionDetails>
                  <Box sx={{ p: 2 }}>
                   

                    {/* Contrôle du seuil */}
                    <Box sx={{ mb: 2 }}>
                      <Typography gutterBottom variant="body2">
                        Seuil d'humidité: {device.automation?.threshold}%
                      </Typography>
                      <Slider
  value={device.automation?.threshold || 40}
  onChange={(e, val) => handleThresholdChange(device.id, val)}
  min={0}
  max={100}
  marks={[
    { value: 0, label: '0%' },
    { value: 20, label: '20%' },
    { value: 40, label: '40%' },
    { value: 60, label: '60%' },
    { value: 80, label: '80%' },
    { value: 100, label: '100%' }
  ]}
  disabled={!device.automation?.enabled}
/>
                    </Box>

                    {/* Liste des pompes et vannes */}
                    {device.pumps.map((pump) => (
                      <Box key={pump.id} sx={{ mb: 4, p: 3, borderRadius: 3, backgroundColor: pump.enabled ? '#e3f2fd' : '#ffffff' }}>
                        {/* Pompes */}
                        <Box sx={{ mb: 2 }}>
                          <Typography variant="h5" sx={{ display: 'flex', alignItems: 'center' }}>
                            <Plumbing sx={{ mr: 1, color: pump.enabled ? '#4caf50' : '#bdbdbd' }} />
                            {pump.name}
                          </Typography>
                          <FormControlLabel
                            control={<Switch checked={pump.enabled} onChange={() => togglePump(device.id, pump.id)} />}
                            label={pump.enabled ? "Activée" : "Désactivée"}
                          />
                          
                          {/* Programmation Pompe */}
                          <Grid container spacing={2} sx={{ mt: 1 }}>
                            <Grid item xs={12} md={6}>
                              <TextField
                                label="Durée (minutes)"
                                type="number"
                                value={pump.duration}
                                onChange={(e) => handlePumpDurationChange(device.id, pump.id, e.target.value)}
                                InputProps={{ inputProps: { min: 0 } }}
                                fullWidth
                              />
                            </Grid>
                          </Grid>
                        </Box>

                        {/* Vannes */}
                        {pump.valves.map((valve) => (
                          <Box key={valve.id} sx={{ ml: 3, mt: 2, p: 2, backgroundColor: '#f5f5f5', borderRadius: 2 }}>
                            <Typography sx={{ display: 'flex', alignItems: 'center' }}>
                              <Opacity sx={{ mr: 1, color: valve.enabled ? '#4caf50' : '#bdbdbd' }} />
                              Vanne {valve.id}
                            </Typography>
                            <FormControlLabel
                              control={<Switch checked={valve.enabled} onChange={() => toggleValve(device.id, pump.id, valve.id)} />}
                              label={valve.enabled ? "Activée" : "Désactivée"}
                            />
                            <TextField
                              label="Durée (minutes)"
                              value={valve.duration}
                              onChange={(e) => handleValveDurationChange(device.id, pump.id, valve.id, e.target.value)}
                              InputProps={{ inputProps: { min: 0 } }}
                              fullWidth
                              sx={{ mt: 1 }}
                            />
                          </Box>
                        ))}
                      </Box>
                    ))}

                    {device.id === 1 && (
                          <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}>
                            <Button 
                              variant="contained" 
                              color="primary" 
                              onClick={saveSystem1State}
                              startIcon={<SaveIcon />}
                              sx={{ fontWeight: 'bold', mt: 2 }}
                            >
                              Sauvegarder la programmation
                            </Button>
                          </Box>
                        )}
                        
                    <Box sx={{ textAlign: 'center', mt: 4 }}>
          <Button
            variant="contained"
            color="primary"
            startIcon={<SaveIcon />}
            onClick={saveAllSchedules}
          >
            Sauvegarder l'historique
          </Button>
        </Box>
                  </Box>
                </AccordionDetails>
              </Accordion>
            </Grid>
          ))}
        </Grid>

        
      </Box>
    </LocalizationProvider>
  );
};

export default AutoProgramming;
