import React, { useState, useEffect } from 'react';
import { Box, Typography, Paper, Grid, Chip, Stack } from '@mui/material';
import { 
  doc, 
  onSnapshot, 
  addDoc, 
  collection 
} from 'firebase/firestore';import { saveTechnicalData } from '../services/api';
import ThermometerGauge from '../components/ThermometerGauge';
import { Circle } from '@mui/icons-material';
import DevicesIcon from '@mui/icons-material/Devices';
import PowerIcon from '@mui/icons-material/Power';
import PowerOffIcon from '@mui/icons-material/PowerOff';
import FiberManualRecordIcon from '@mui/icons-material/FiberManualRecord';
import { useDevices } from './DevicesContext';
import { db } from '../firebase-config';



const Dashboard = () => {
  // États dynamiques pour les données des capteurs
  const [soilMoisture, setSoilMoisture] = useState(40);
  const [isRaining, setIsRaining] = useState(false);
  const [pumpStatus, setPumpStatus] = useState('OFF');
const [valveStatus, setValveStatus] = useState('OFF');
  const [waterLevel, setWaterLevel] = useState(0); // Modification ici
  const [actuatorsStatus, setActuatorsStatus] = useState([]);
  const { systems = [] } = useDevices();

  // États statiques pour les autres données
  const [weather] = useState({
    temperature: 20,
    humidity: 50,
  });
const [loading, setLoading] = useState(true);
const [error, setError] = useState(null);
  // Connexion temps réel à Firestore
useEffect(() => {
  const docRef = doc(db, "etatCapteurs", "data");
  const consommationRef = doc(db, "consommation", "actuelle"); // Ajout

  const unsubscribeCapteurs  = onSnapshot(docRef, 
    (docSnap) => {
      try {
        if (!docSnap.exists()) {
          throw new Error("Document non trouvé");
        }

        const data = docSnap.data();
        console.log('Données Firestore:', data);

        // Validation des données
        const requiredFields = [
          'solPourcentage', 
          'etatPluie',
          'pumpState',
          'valveState'
        ];
        
        if (requiredFields.some(field => !data[field])) {
          throw new Error("Structure de données invalide");
        }

        // Mettre à jour tous les états
        setSoilMoisture(parseInt(data.solPourcentage));
        setIsRaining(data.etatPluie.includes("Il pleut"));
        setPumpStatus(data.pumpState);
        setValveStatus(data.valveState);
        setLoading(false);

      } catch (err) {
        console.error(err);
        setError(err.message);
        setLoading(false);
      }
    },
    (error) => {
      setError("Erreur de connexion: " + error.message);
      setLoading(false);
    }
  );

  // Nouveau listener pour la consommation
    const unsubscribeConsommation = onSnapshot(consommationRef, 
      (docSnap) => {
        try {
          if (docSnap.exists()) {
            const data = docSnap.data();
            setWaterLevel(data.valeur.toFixed(2)); // Formatage à 2 décimales
          }
        } catch (err) {
          console.error("Erreur consommation:", err);
        }
      },
      (error) => {
        console.error("Erreur connexion consommation:", error);
      }
    );

    return () => {
      unsubscribeCapteurs();
      unsubscribeConsommation();
    };
  }, []);

 



  // Sauvegarde des données techniques
  useEffect(() => {
  const checkAndSave = async () => {
    try {
      if (systems?.length > 0) {
        // Sauvegarde des données techniques complètes
        await saveTechnicalData({
          temperature: weather.temperature,
          airHumidity: weather.humidity,
          soilMoisture: soilMoisture,
          isRaining: isRaining,
          waterLevel: waterLevel,
          systemStatuses: systems.map(system => ({
            name: system.name,
            pumps: system.pumps?.map(pump => ({
              name: pump.name,
              status: pump.status || 'inactive',
              valves: pump.valves?.map(valve => ({
                name: valve.name,
                status: valve.status || 'inactive'
              })) || []
            })) || []
          }))
        });


        
        
      }
    } catch (error) {
      console.error('Erreur:', error);
    }
  };

  checkAndSave();
  const interval = setInterval(checkAndSave, 300000);
  return () => clearInterval(interval);
}); // Mise à jour des dépendance

  const StatusIndicator = ({ status }) => (
    <Circle fontSize="small" sx={{
      color: status === 'active' ? '#4caf50' : '#f44336',
      marginRight: 1
    }} />
  );

  // Calcul des dispositifs connectés et déconnectés
  const totalDevices = systems.length;

  // Un système est "connecté" s’il a au moins une pompe ou une vanne active (status: 'ON')
const isSystemConnected = (system) => {
  if (system.name === "Système N°1") {
    return pumpStatus === 'ON' || valveStatus === 'ON';
  }

  // Pour les autres systèmes : on vérifie l’état des pompes et vannes s’il y en a
  const hasActivePump = system.pumps?.some(pump => pump.status === 'ON');
  const hasActiveValve = system.pumps?.some(pump =>
    pump.valves?.some(valve => valve.status === 'ON')
  );

  return hasActivePump || hasActiveValve;
};

const connectedDevices = systems.filter(isSystemConnected).length;
const disconnectedDevices = totalDevices - connectedDevices;


  // Modification des statistiques avec les nouveaux labels
  const stats = [
    { title: "Systèmes Totaux", value: totalDevices, icon: <DevicesIcon fontSize="large" />, color: "#3498db" },
    { title: "Systèmes Connectés", value: connectedDevices, icon: <PowerIcon fontSize="large" />, color: "#388e3c" },
    { title: "Systèmes Hors Ligne", value: disconnectedDevices, icon: <PowerOffIcon fontSize="large" />, color: "#e74c3c" }
  ];

  useEffect(() => {
    const savedConfig = JSON.parse(localStorage.getItem('autoControlConfig')) || [];
    setActuatorsStatus(savedConfig);
  }, []);
// Au début du retour
if (loading) {
  return <Box sx={{ p: 3, textAlign: 'center' }}>Chargement des données...</Box>;
}

if (error) {
  return (
    <Box sx={{ p: 3, color: 'error.main' }}>
      <Typography variant="h6">Erreur : {error}</Typography>
      <Typography>Vérifiez la console pour plus de détails</Typography>
    </Box>
  );
}
  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h3" sx={{ textAlign: 'center', mb: 6, fontWeight: 'bold', color: '#2c3e50' }}>
        Dashboard
      </Typography>

      
<Grid container spacing={3} justifyContent="center" sx={{ my: 12 }}>
  {stats.map((stat, index) => (
    <Grid item xs={12} md={4} key={index} sx={{ display: 'flex', justifyContent: 'center' }}>
      <Box display="flex" alignItems="center">
        <FiberManualRecordIcon sx={{ color: stat.color, mr: 1 }} />
        <Typography variant="h6" sx={{ fontWeight: '500' }}>
          {stat.title}: <strong>{stat.value}</strong>
        </Typography>
      </Box>
    </Grid>
  ))}
</Grid>

      {/* Conteneur principal pour les jauges */}
      <Box sx={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 8, // Espace vertical entre les lignes
        mb: 8
      }}>
        {/* Première ligne */}
        <Grid container spacing={5} justifyContent="center">
          <Grid item xs={12} sm={6} lg={4}>
            <ThermometerGauge
              type="temperature"
              value={weather.temperature}
              unit="°C"
              min={0}
              max={50}
            />
          </Grid>

          <Grid item xs={12} sm={6} lg={4}>
            <ThermometerGauge
              type="air"
              value={weather.humidity}
              unit="%"
              min={0}
              max={100}
            />
          </Grid>

          <Grid item xs={12} sm={6} lg={4}>
            <ThermometerGauge
              type="rain"
              value={isRaining ? "Pluie" : "pas de pluie"}
              status
            />
          </Grid>
        </Grid>

        {/* Deuxième ligne */}
        <Grid container spacing={5} justifyContent="center">
          <Grid item xs={12} sm={6} lg={4}>
            <ThermometerGauge
              type="soil"
              value={soilMoisture}
              unit="%"
              min={0}
              max={100}
            />
          </Grid>
          <Grid item xs={12} sm={6} lg={4}>
            <ThermometerGauge
              type="water"
              value={waterLevel}
              unit="L"
              min={0}
              max={1000}
            />
          </Grid>
        </Grid>
      </Box>

      <Typography variant="h5" sx={{ mt: 8, mb: 2, color: '#2c3e50' }}>
        Status Systèmes d'Irrigation
      </Typography>

      <Grid container spacing={3}>
 {systems.map((system) => (
  <Grid item xs={12} md={6} lg={4} key={system.id}>
    <Paper sx={{ p: 2, height: '100%' }}>
      <Typography variant="h6" sx={{ mb: 1 }}>
        {system.name}
        {system.name === "Système N°1" && (
          <Chip 
            label="Temps réel" 
            color="success" 
            size="small" 
            sx={{ ml: 1 }}
          />
        )}
      </Typography>

      {system.name === "Système N°1" ? (
        // Affichage pompe et vanne uniquement pour Système N°1
        <Box sx={{ mb: 2, p: 1.5, border: '1px solid #e0e0e0', borderRadius: 1 }}>
          <Stack direction="row" alignItems="center" sx={{ mb: 1 }}>
            <Circle fontSize="small" sx={{
              color: pumpStatus === 'ON' ? '#4caf50' : '#f44336',
              marginRight: 1
            }} />
            <Typography variant="body1" sx={{ flexGrow: 1 }}>
              Pompe Principale
            </Typography>
            <Chip
              label={pumpStatus === 'ON' ? 'ACTIVE' : 'INACTIVE'}
              size="small"
              color={pumpStatus === 'ON' ? 'success' : 'error'}
            />
          </Stack>

          <Stack direction="row" alignItems="center">
            <Circle fontSize="small" sx={{
              color: valveStatus === 'ON' ? '#4caf50' : '#f44336',
              marginRight: 1
            }} />
            <Typography variant="body2" sx={{ flexGrow: 1 }}>
              Vanne Principale
            </Typography>
            <Chip
              label={valveStatus === 'ON' ? 'OUVERTE' : 'FERMÉE'}
              size="small"
              variant="outlined"
              color={valveStatus === 'ON' ? 'success' : 'error'}
            />
          </Stack>
        </Box>
      ) : (
        <Typography variant="body2" sx={{ color: 'gray' }}>
          Ce système est hors ligne ou n’a pas de données de pompe/vanne à afficher.
        </Typography>
      )}
    </Paper>
  </Grid>
))}

      </Grid>
    </Box>
  );
};

export default Dashboard;
