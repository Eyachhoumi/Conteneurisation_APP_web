import React, { useState, useEffect } from 'react';
import { Divider, Box, useMediaQuery, Typography, Card,List, ListItem, ListItemIcon, ListItemText , CardContent, Button,  Accordion, AccordionSummary, AccordionDetails, Grid, Chip, Table, TableBody,  TableCell,TableContainer,TableHead,TableRow,Paper,} from '@mui/material';
import { getDoc,doc,getDocs, collection,  writeBatch } from 'firebase/firestore';
import { db } from '../firebase-config';
import { resetTechnicalData, getTechnicalDataHistory } from '../services/api';
// Corriger l'importation de l'icône Delete
// Section des imports d'icônes
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import DeleteIcon from '@mui/icons-material/Delete';
import Plumbing from '@mui/icons-material/Plumbing';
import Opacity from '@mui/icons-material/Opacity';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import TimerIcon from '@mui/icons-material/Timer';
import Water from '@mui/icons-material/Water';// Fonction de conversion récursive des timestamps Firebase
// Modifiez la fonction convertTimestamps
const convertTimestamps = (obj) => {
  if (obj === null || typeof obj !== 'object') return obj;

  // Gestion des Timestamp Firebase
  if (typeof obj?.toDate === 'function') {
    return obj.toDate();
  }

  // Gestion des chaînes ISO
  if (typeof obj === 'string' && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}/.test(obj)) {
    return new Date(obj);
  }

  if (Array.isArray(obj)) {
    return obj.map(convertTimestamps);
  }

  return Object.entries(obj).reduce((acc, [key, value]) => {
    acc[key] = convertTimestamps(value);
    return acc;
  }, {});
};

const HistoryPage = () => {
  const [irrigationHistory, setIrrigationHistory] = useState([]);
  const [irrigationLoading, setIrrigationLoading] = useState(true);
  const isMobile = useMediaQuery('(max-width:600px)');

  // État pour l'historique technique
  //const [technicalHistory, setTechnicalHistory] = useState([]);
  //const [technicalLoading, setTechnicalLoading] = useState(true);

  const formatDateTime = (date) => {
    if (!date || !(date instanceof Date) || isNaN(date.getTime())) {
      try {
        if (typeof date === 'string') {
          const parsedDate = new Date(date);
          if (!isNaN(parsedDate.getTime())) {
            return parsedDate.toLocaleString('fr-FR', {
              day: '2-digit',
              month: '2-digit',
              year: 'numeric',
              hour: '2-digit',
              minute: '2-digit'
            });
          }
        }
        return 'Date invalide';
      } catch {
        return 'Date invalide';
      }
    }
    
    return date.toLocaleString('fr-FR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

   const fetchIrrigationHistory = async () => {
    try {
      const querySnapshot = await getDocs(collection(db, 'schedules'));
      const historyData = querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...convertTimestamps(doc.data()),
      }));
      
      setIrrigationHistory(historyData.sort((a, b) => 
        new Date(b.timestamp) - new Date(a.timestamp)
      ));
    } catch (error) {
      console.error('Erreur irrigation:', error);
      setIrrigationHistory([]);
    } finally {
      setIrrigationLoading(false);
    }
  };


  const clearIrrigationHistory = async () => {
    if (!window.confirm('Confirmer la suppression de l\'historique d\'irrigation ?')) return;
    
    try {
      const batch = writeBatch(db);
      const querySnapshot = await getDocs(collection(db, 'schedules'));
      querySnapshot.forEach(doc => batch.delete(doc.ref));
      await batch.commit();
      await fetchIrrigationHistory();
    } catch (error) {
      console.error('Erreur suppression irrigation:', error);
    }
  };

  // Gestion de l'historique technique
// Mettre à jour la fonction fetchTechnicalHistory
{/*const fetchTechnicalHistory = async () => {
  try {
    const technicalSnapshot = await getDocs(collection(db, 'technicalData'));
    
    const loadedHistory = technicalSnapshot.docs.map(doc => {
      const data = doc.data();
      return convertTimestamps({
        id: doc.id,
        ...data,
        // Ajouter les champs manquants si nécessaire
        systemStatuses: data.systemStatuses || [],
        waterConsumption: data.waterConsumption || 0
      });
    });

    setTechnicalHistory(loadedHistory.sort((a, b) => 
      new Date(b.timestamp) - new Date(a.timestamp)
    ));
  } catch (error) {
    console.error("Erreur technique:", error);
    setTechnicalHistory([]);
  } finally {
    setTechnicalLoading(false);
  }
};



  {/*const clearTechnicalHistory = async () => {
    if (!window.confirm('Confirmer la suppression de l\'historique technique ?')) return;
    
    try {
      await resetTechnicalData();
      setTechnicalHistory([]);
    } catch (error) {
      console.error('Erreur suppression technique:', error);
    }
  };

  

  

    // Mobile optimisé
   // Mettre à jour MobileTechnicalCard
const MobileTechnicalCard = ({ entry }) => {
  const hasSystemData = entry.systemStatuses?.length > 0;

  return (
    <Card sx={{ mb: 2 }}>
      <CardContent>
        <Typography variant="subtitle2" gutterBottom>
          📅 {formatDateTime(entry.timestamp)}
        </Typography>
        
        <Grid container spacing={1}>
          <Grid item xs={6}>
            <Typography variant="body2">
              🌡️ Température: {entry.temperature || 'N/A'}°C
            </Typography>
          </Grid>
          
          {hasSystemData && entry.systemStatuses.map((system, index) => (
            <Grid item xs={12} key={index}>
              <Divider sx={{ my: 1 }} />
              <Typography variant="caption" color="textSecondary">
                {system.name}
              </Typography>
              {system.pumps?.map((pump, pumpIndex) => (
                <Box key={pumpIndex} sx={{ pl: 1 }}>
                  <Typography variant="body2">
                    ⚙️ Pompe: {pump.status.toUpperCase()}
                  </Typography>
                </Box>
              ))}
            </Grid>
          ))}
        </Grid>
      </CardContent>
    </Card>
  );
};*/}
  
  useEffect(() => {
    fetchIrrigationHistory();
    //fetchTechnicalHistory();
  }, []);
     
    return (
      <Box sx={{ 
        p: isMobile ? 1 : 4,
        backgroundColor: '#f5f6fa',
        minHeight: '100vh'
      }}>
               <Typography variant="h3" sx={{ textAlign: 'center', mb: 6, fontWeight: 'bold', color: '#34495e' }}>
       
          Historique Complet
        </Typography>
  
        {/* Section Irrigation */}
        <Box sx={{ mb: 8 }}>
          <Box sx={{ 
            display: 'flex', 
            flexDirection: isMobile ? 'column' : 'row', 
            justifyContent: 'space-between', 
            alignItems: 'center', 
            mb: 3,
            gap: 2
          }}>
            <Typography variant="h4" sx={{ 
              fontSize: isMobile ? '1.3rem' : '1.5rem',
              color: '#2c3e50'
            }}>
              Historique d'Irrigation
            </Typography>
            <Button
              variant="contained"
              color="error"
              startIcon={<DeleteIcon />}
              onClick={clearIrrigationHistory}
              disabled={irrigationLoading || irrigationHistory.length === 0}
              fullWidth={isMobile}
              size={isMobile ? 'small' : 'medium'}
            >
              {isMobile ? 'Effacer' : 'Effacer l\'historique'}
            </Button>
          </Box>
  
          {irrigationHistory.map((entry) => (
            <Accordion key={entry.id} sx={{ mb: 2 }}>
              <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                <Box sx={{ 
                  width: '100%', 
                  display: 'flex', 
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: 1
                }}>
                  <Chip
                    label={
                      entry.type === 'automatic' ? 'Automatique' : 
                      entry.type === 'manual' ? 'Manuel' : 'Planifié'
                    }
                    color={
                      entry.type === 'automatic' ? 'success' :
                      entry.type === 'manual' ? 'primary' : 'secondary'
                    }
                    size={isMobile ? 'small' : 'medium'}
                  />
                  <Typography variant={isMobile ? 'body2' : 'body1'}>
                    {isMobile 
                      ? formatDateTime(entry.timestamp)
                      : formatDateTime(entry.timestamp)}
                  </Typography>
                </Box>
              </AccordionSummary>
  
              <AccordionDetails>
                <Grid container spacing={2}>
                  {entry.devices?.map((device) => (
                    <Grid item xs={12} key={device.id}>
                      <Card sx={{ 
                        backgroundColor: '#f8f9fa',
                        boxShadow: isMobile ? 'none' : undefined
                      }}>
                        <CardContent>
                          <Typography variant="h6" sx={{ mb: 1 }}>
                            {device.name}
                          </Typography>
  
                          {device.automation?.enabled && device.automation.threshold && (
                            <Box sx={{
                              backgroundColor: '#e3f2fd',
                              borderRadius: 2,
                              p: 1,
                              mb: 2,
                              display: 'flex',
                              alignItems: 'center'
                            }}>
                              <Water sx={{ mr: 1, fontSize: isMobile ? '1rem' : '1.2rem' }} />
                              <Typography variant="body2">
                                Seuil: {device.automation.threshold}%
                              </Typography>
                            </Box>
                          )}
  
                          {device.pumps?.filter(p => p.enabled).map((pump) => (
                            <Box key={pump.id} sx={{ mb: 2 }}>
                              <Box sx={{ 
                                display: 'flex', 
                                alignItems: 'center', 
                                mb: 1 
                              }}>
                                <Plumbing sx={{ 
                                  mr: 1, 
                                  color: '#4caf50',
                                  fontSize: isMobile ? '1rem' : '1.2rem'
                                }} />
                                <Typography variant={isMobile ? 'body2' : 'body1'}>
                                  {pump.name} - Active
                                </Typography>
                              </Box>
  
                                <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                                  <AccessTimeIcon sx={{ mr: 1, color: '#757575' }} />
                                  <Typography variant="caption">
                                    Début: {formatDateTime(pump.startDate)}
                                  </Typography>
                                  </Box>
                                <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                                  <TimerIcon sx={{ mr: 1, color: '#757575' }} />
                                  <Typography variant="body2">
                                    Durée: {pump.duration} minutes
                                  </Typography>
                                </Box>
                                
  
                              {pump.valves?.filter(v => v.enabled).map((valve) => (
                                <Box key={valve.id} sx={{ 
                                  pl: isMobile ? 0 : 2,
                                  mt: 1,
                                  borderLeft: isMobile ? 'none' : '2px solid #eee'
                                }}>
                                  <Box sx={{ display: 'flex', alignItems: 'center' }}>
                                    <Opacity sx={{ mr: 1, color: '#4caf50' }} />
                                    <Typography variant="body2">
                                      Vanne {valve.id} - Ouverte
                                    </Typography>
                                  </Box>
                                  <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                                  <AccessTimeIcon sx={{ mr: 1, color: '#757575' }} />
                                  <Typography variant="caption">
                                    Début: {formatDateTime(valve.startDate)}
                                  </Typography>
                                  </Box>

                                  <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                                  <TimerIcon sx={{ mr: 1, color: '#757575' }} />
                                  <Typography variant="body2">
                                    Durée: {valve.duration} minutes
                                  </Typography>
                                </Box>
                                </Box>
                            ))}
                          </Box>
                        ))}
                      </CardContent>
                    </Card>
                  </Grid>
                ))}
              </Grid>
            </AccordionDetails>
          </Accordion>
        ))}
      </Box>

{/* Section Données Techniques 
<Box>
        <Box sx={{ 
          display: 'flex', 
          flexDirection: isMobile ? 'column' : 'row', 
          justifyContent: 'space-between', 
          alignItems: 'center', 
          mb: 3,
          gap: 2
        }}>
          <Typography variant="h4" sx={{ 
            fontSize: isMobile ? '1.3rem' : '1.5rem',
            color: '#2c3e50'
          }}>
            Données Techniques
          </Typography>
          <Button
            variant="contained"
            color="error"
            startIcon={<DeleteIcon />}
            onClick={clearTechnicalHistory}
            disabled={technicalLoading || technicalHistory.length === 0}
            fullWidth={isMobile}
            size={isMobile ? 'small' : 'medium'}
          >
            {isMobile ? 'Effacer' : 'Effacer l\'historique'}
          </Button>
        </Box>

        {technicalHistory.map((entry, index) => (
          <Accordion key={index} sx={{ mb: 2 }}>
            <AccordionSummary expandIcon={<ExpandMoreIcon />}>
              <Typography sx={{ 
                fontWeight: 'bold',
                fontSize: isMobile ? '0.9rem' : '1rem'
              }}>
                {isMobile 
                  ? formatDateTime(entry.timestamp)
                  : formatDateTime(entry.timestamp)}
              </Typography>
            </AccordionSummary>
            
            <AccordionDetails>
              {isMobile ? (
                <MobileTechnicalCard entry={entry} />
              ) : (
                <TableContainer component={Paper}>
                
                <Table>
                  <TableHead>
  <TableRow>
    <TableCell align="center">Système</TableCell>
    <TableCell align="center">État Pompe</TableCell>
    <TableCell align="center">État Vanne</TableCell>
    <TableCell align="right">Température (°C)</TableCell>
    <TableCell align="right">Humidité Air (%)</TableCell>
    <TableCell align="right">Humidité Sol (%)</TableCell>
    <TableCell align="center">Pluie</TableCell>
    <TableCell align="right">Consommation (L)</TableCell>
  </TableRow>
</TableHead>
   <TableBody>
  {technicalHistory.map((entry) => (
    <TableRow key={entry.id}>
<TableCell align="center">
        {entry.systemStatuses?.[0]?.name || 'N/A'}
      </TableCell>

      <TableCell align="center">
        <Chip 
          label={entry.pumpStatus} 
          color={entry.pumpStatus === 'ON' ? 'success' : 'error'}
        />
      </TableCell>

      <TableCell align="center">
        <Chip
          label={entry.valveStatus}
          color={entry.valveStatus === 'OPEN' ? 'success' : 'error'}
          variant="outlined"
        />
      </TableCell>

      <TableCell align="right">{entry.temperature}°C</TableCell>
      <TableCell align="right">{entry.airHumidity}%</TableCell>
      <TableCell align="right">{entry.soilMoisture}%</TableCell>
      
      <TableCell align="center">
        {entry.isRaining ? '🌧️' : '☀️'}
      </TableCell>

      <TableCell align="right">
        <Box display="flex" alignItems="center" justifyContent="flex-end">
          <Water fontSize="small" sx={{ mr: 1 }} />
          {entry.waterConsumption.toFixed(2)}L
        </Box>
      </TableCell>
    </TableRow>
  ))}
</TableBody>
                                </Table>
              </TableContainer>
              )}
            </AccordionDetails>
          </Accordion>
        ))}
      </Box>*/}
    </Box>
  );
};

export default HistoryPage;