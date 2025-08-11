import React, { useState } from 'react';
import { 
  Box, Typography, Grid, Accordion, AccordionSummary, AccordionDetails, 
  Switch, Button, TextField, FormControlLabel, Divider
} from '@mui/material';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { DateTimePicker } from '@mui/x-date-pickers/DateTimePicker';
import { fr } from 'date-fns/locale';
import { Save as SaveIcon } from '@mui/icons-material';
import { Plumbing, Opacity,Devices } from '@mui/icons-material';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import { db, setDoc, doc, addDoc, collection } from '../firebase-config';
import { Timestamp, serverTimestamp } from 'firebase/firestore';


const SchedulingPage = () => {
  const [expanded, setExpanded] = useState(null);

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
    }
    
  ]);
  const handleAccordionChange = (panel) => (event, isExpanded) => {
    setExpanded(isExpanded ? panel : false);
  };

  // Handlers pour les pompes
  const handlePumpDateChange = (deviceId, pumpId, newDate) => {
    setDevices(devices.map(device => 
      device.id === deviceId ? {
        ...device,
        pumps: device.pumps.map(pump =>
          pump.id === pumpId ? { ...pump, startDate: newDate } : pump
        )
      } : device
    ));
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

  // Handlers pour les vannes
  const handleValveDateChange = (deviceId, pumpId, valveId, newDate) => {
    setDevices(devices.map(device => 
      device.id === deviceId ? {
        ...device,
        pumps: device.pumps.map(pump =>
          pump.id === pumpId ? {
            ...pump,
            valves: pump.valves.map(valve =>
              valve.id === valveId ? { ...valve, startDate: newDate } : valve
            )
          } : pump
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

    const dataToSave = {
      controlMode: false, // Mode programmé
      pumpScheduled: {
        enabled: pump.enabled,
        startDate: pump.startDate.toISOString(),
        duration: pump.duration
      },
      valveScheduled: {
        enabled: valve.enabled,
        startDate: valve.startDate.toISOString(),
        duration: valve.duration
      }
    };

    const systemRef = doc(db, 'controlSystems', 'system1');
    await setDoc(systemRef, dataToSave, { merge: true });

    alert('Programmation sauvegardée !');
  } catch (error) {
    console.error('Erreur:', error);
    alert(error.message);
  }
};



  const saveAllSchedules = async () => {
    try {
      const serializedDevices = devices.map(device => ({
        ...device,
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
        type: 'calendar', // Ajout du type
        devices: serializedDevices,
      };
  
      await addDoc(collection(db, 'schedules'), dataToSave);
      alert('Sauvegarde calendaire réussie !');
    } catch (error) {
      console.error('Erreur:', error);
      alert(error.message);
    }
  };
  

  return (
    <LocalizationProvider dateAdapter={AdapterDateFns} adapterLocale={fr}>
      <Box sx={{ p: 4 }}>
        <Typography variant="h3" sx={{ textAlign: 'center', mb: 6, fontWeight: 'bold', color: '#34495e' }}>
          Activation Programmée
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
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                      <Typography variant="h5" sx={{ display: 'flex', alignItems: 'center', fontSize: '1.3rem' }}>
                        <Devices fontSize="small" sx={{ mr: 0.5 }} />
                        <span style={{ whiteSpace: 'nowrap' }}>{device.name}</span>
                      </Typography>
                      
                    </Box>               
                     </AccordionSummary>

                <AccordionDetails>
                  <Box sx={{ p: 2 }}>
                    <Divider sx={{ mb: 3 }} />
                    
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
                              <DateTimePicker
                                label="Début de programmation"
                                value={pump.startDate}
                                onChange={(newDate) => handlePumpDateChange(device.id, pump.id, newDate)}
                                renderInput={(params) => <TextField {...params} fullWidth />}
                              />
                            </Grid>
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
                              label={valve.enabled ? "Ouverte" : "Fermée"}
                            />
                            
                            {/* Programmation Vanne */}
                            <Grid container spacing={2} sx={{ mt: 1 }}>
                              <Grid item xs={12} md={6}>
                                <DateTimePicker
                                  label="Début de programmation"
                                  value={valve.startDate}
                                  onChange={(newDate) => handleValveDateChange(device.id, pump.id, valve.id, newDate)}
                                  renderInput={(params) => <TextField {...params} fullWidth />}
                                />
                              </Grid>
                              <Grid item xs={12} md={6}>
                                <TextField
                                  label="Durée (minutes)"
                                  type="number"
                                  value={valve.duration}
                                  onChange={(e) => handleValveDurationChange(device.id, pump.id, valve.id, e.target.value)}
                                  InputProps={{ inputProps: { min: 0 } }}
                                  fullWidth
                                />
                              </Grid>
                            </Grid>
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

                    <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}>
                    <Button 
                        variant="contained" 
                        color="primary" 
                        onClick={saveAllSchedules}
                        startIcon={<SaveIcon />}
                        sx={{ fontWeight: 'bold' }}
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

export default SchedulingPage;