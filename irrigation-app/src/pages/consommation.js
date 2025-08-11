import React, { useEffect, useState, useRef } from 'react';
import {
  Typography,
  TextField,
  Button,
  Grid,
  Paper,
  Box,
  CircularProgress,
  useTheme
} from '@mui/material';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { db } from '../firebase-config';
import { setDoc, doc, onSnapshot, collection, addDoc, query, orderBy, getDocs } from 'firebase/firestore';
import GaugeChart from 'react-gauge-chart';

const RealTimeConsumption = () => {
 const theme = useTheme();
  // États
  const [flowRate, setFlowRate] = useState(0);
  const [isPumpOn, setIsPumpOn] = useState(false);
  const [consumption, setConsumption] = useState(0);
  const [maxConsumption, setMaxConsumption] = useState(100);
  const [historicalData, setHistoricalData] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Références
  const timer = useRef(null);
  const startTimeRef = useRef(null); // Correction ici
  const lastHistoryUpdate = useRef(Date.now());


  // Styles unifiés
  const styles = {
    mainContainer: {
      padding: theme.spacing(4),
      minHeight: '100vh',
      backgroundColor: theme.palette.background.default,
      maxWidth: 1200,
      margin: '0 auto'
    },
    header: {
      marginBottom: theme.spacing(4),
      color: theme.palette.primary.main,
      fontWeight: 700,
      textAlign: 'center'
    },
    card: {
      padding: theme.spacing(3),
      borderRadius: theme.shape.borderRadius,
      boxShadow: theme.shadows[3],
      backgroundColor: theme.palette.background.paper
    },
    gaugeContainer: {
      height: 250,
      margin: theme.spacing(4, 0)
    },
    chartContainer: {
      height: 400,
      marginBottom: theme.spacing(4)
    },
    statusContainer: {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: theme.spacing(1),
      marginTop: theme.spacing(2)
    }
  };

// Remplacer la synchronisation du débit par celle de la consommation
useEffect(() => {
  const docRef = doc(db, 'consommation', 'actuelle');
  setDoc(docRef, { 
    valeur: consumption,
  }, { merge: true });
}, [consumption]); // Déclenché à chaque changement de consommation



  // Écoute du statut de la pompe
  useEffect(() => {
    const pumpRef = doc(db, 'devices', 'pumpStatus');
    return onSnapshot(pumpRef, (docSnapshot) => {
      setIsPumpOn(docSnapshot.data()?.isOn ?? false);
    });
  }, []);

// Calcul de la consommation (version corrigée)
  useEffect(() => {
    if (isPumpOn) {
      startTimeRef.current = Date.now(); // Initialisation de la référence
      
      timer.current = setInterval(() => {
        const now = Date.now();
        const elapsedSeconds = (now - startTimeRef.current) / 1000;
        const newConsumption = flowRate * (elapsedSeconds / 60);
        
        setConsumption(Math.min(newConsumption, maxConsumption).toFixed(2));
      }, 1000);
    }

    return () => {
      if (timer.current) {
        clearInterval(timer.current);
        // Sauvegarde finale avec la référence correcte
        const finalConsumption = flowRate * ((Date.now() - startTimeRef.current) / 60000);
        addHistoryEntry(finalConsumption);
      }
    };
  }, [isPumpOn, flowRate, maxConsumption]);



  // Chargement de l'historique
  useEffect(() => {
    const loadHistory = async () => {
      try {
        const q = query(collection(db, 'waterConsumption'), orderBy('timestamp', 'asc'));
        const snapshot = await getDocs(q);
        
        const safeData = snapshot.docs.map(doc => {
          const data = doc.data();
          return {
            value: Number(data.value) || 0,
            timestamp: data.timestamp?.toDate() || new Date()
          };
        });
        
        setHistoricalData(safeData);
      } catch (error) {
        console.error("Erreur de chargement:", error);
      } finally {
        setLoading(false);
      }
    };
    
    loadHistory();
  }, []);

  const addHistoryEntry = async (value) => {
    try {
      await addDoc(collection(db, 'waterConsumption'), {
        value: Math.round(value * 100) / 100,
        timestamp: new Date()
      });
    } catch (error) {
      console.error("Erreur sauvegarde historique:", error);
    }
  };

// Modification de handlePumpStop
  const handlePumpStop = async () => {
    if (timer.current && startTimeRef.current) {
      clearInterval(timer.current);
      const finalConsumption = flowRate * ((Date.now() - startTimeRef.current) / 60000);
      await addHistoryEntry(finalConsumption);
      setConsumption(prev => Math.round(finalConsumption * 100) / 100);
    }
  };

const handleFlowRateChange = (e) => {
  setFlowRate(e.target.value);
};


  const handleReset = () => {
    setConsumption(0);
  };



return (
    <Box sx={styles.mainContainer}>
       <Typography variant="h3" sx={{ textAlign: 'center', mb: 6, fontWeight: 'bold', color: '#34495e' }}>
          Consommation d'eau
             </Typography>

      <Grid container spacing={4} justifyContent="center">
        {/* Configuration */}
        <Grid item xs={12} md={8}>
          <Paper sx={styles.card}>
            <Typography variant="h6" gutterBottom color="textSecondary">
              Configuration
            </Typography>
            <Grid container spacing={2}>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Débit (L/min)"
                  type="number"
                  variant="outlined"
                  value={flowRate}
                  onChange={handleFlowRateChange}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Seuil Max (L)"
                  type="number"
                  variant="outlined"
                  value={maxConsumption}
                  onChange={(e) => setMaxConsumption(Math.max(1, parseFloat(e.target.value) || 1))}
                />
              </Grid>
            </Grid>

            {/* État de la Pompe - Version réduite */}
            <Box sx={styles.statusContainer}>
              <Box
                sx={{
                  width: 15,
                  height: 15,
                  borderRadius: '50%',
                  backgroundColor: isPumpOn ? theme.palette.success.main : theme.palette.error.main,
                  mr: 1
                }}
              />
              <Typography variant="caption" color="textSecondary">
                Pompe: {isPumpOn ? 'ACTIVE' : 'INACTIVE'}
              </Typography>
            </Box>
          </Paper>
        </Grid>

        {/* Jauge */}


<Grid item xs={12} md={6}>
          <Paper sx={styles.card}>
            <Typography variant="h6" gutterBottom color="textSecondary">
              Consommation L\min
            </Typography>
            <Box 
  sx={{ 
    height: 250, 
    display: 'flex', 
    justifyContent: 'center', 
    alignItems: 'center', 
    flexDirection: 'column' 
  }}
>
  <Box
    sx={{
      width: 50,
      height: '100%',
      border: '2px solid ' + theme.palette.divider,
      borderRadius: 2,
      overflow: 'hidden',
      position: 'relative',
      backgroundColor: theme.palette.grey[200]
    }}
  >
    <Box
      sx={{
        position: 'absolute',
        bottom: 0,
        width: '100%',
        height: `${Math.min((consumption / maxConsumption) * 100, 100)}%`,
        backgroundColor: 
          consumption / maxConsumption < 0.6
            ? theme.palette.success.main
            : consumption / maxConsumption < 0.9
              ? theme.palette.warning.main
              : theme.palette.error.main,
        transition: 'height 0.5s ease-in-out'
      }}
    />
  </Box>
  <Typography mt={2} variant="h6" color="primary">
    {consumption.toFixed(2)} L
  </Typography>
</Box>


      </Paper>
    </Grid>

        {/* Graphique */}
        <Grid item xs={12} md={10}>
          <Paper sx={styles.card}>
            <Typography variant="h6" gutterBottom color="textSecondary">
              Historique de Consommation
            </Typography>
            <Box sx={styles.chartContainer}>
              {loading ? (
                <Box display="flex" justifyContent="center" alignItems="center" height="100%">
                  <CircularProgress />
                </Box>
              ) : historicalData.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={historicalData}>
                    <CartesianGrid strokeDasharray="3 3" stroke={theme.palette.divider} />
                    <XAxis
                      dataKey="timestamp"
                      tick={{ fill: theme.palette.text.secondary }}
                      tickFormatter={(time) => new Date(time).toLocaleTimeString()}
                    />
                    <YAxis tick={{ fill: theme.palette.text.secondary }} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: theme.palette.background.paper,
                        borderColor: theme.palette.divider,
                        borderRadius: theme.shape.borderRadius
                      }}
                      labelFormatter={(time) => 
                        <Typography variant="caption">
                          {new Date(time).toLocaleDateString('fr-FR', {
                            hour: '2-digit',
                            minute: '2-digit'
                          })}
                        </Typography>
                      }
                    />
                    <Line
                      type="monotone"
                      dataKey="value"
                      stroke={theme.palette.primary.main}
                      strokeWidth={2}
                      dot={false}
                      activeDot={{ r: 6 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              ) : (
                <Box textAlign="center" p={4}>
                  <Typography variant="body1" color="textSecondary">
                    Aucune donnée disponible
                  </Typography>
                </Box>
              )}
            </Box>
          </Paper>
        </Grid>

        {/* Bouton Réinitialisation Centré */}
        <Grid item xs={12} md={6}>
          <Button
            fullWidth
            variant="contained"
            color="secondary"
            onClick={handleReset}
            sx={{
              py: 1.5,
              borderRadius: theme.shape.borderRadius,
              boxShadow: theme.shadows[2],
              '&:hover': {
                boxShadow: theme.shadows[4]
              }
            }}
          >
            Réinitialiser
          </Button>
        </Grid>
      </Grid>
    </Box>
  );
};

export default RealTimeConsumption;