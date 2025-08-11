import React, { useState, useEffect } from 'react';
import { 
  Typography, Box, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper, Button, Accordion,
  AccordionSummary, AccordionDetails, Chip
} from '@mui/material';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import DeleteIcon from '@mui/icons-material/Delete';
import Water from '@mui/icons-material/Water';
import { resetTechnicalData } from '../services/api';
import { getTechnicalDataHistory } from '../services/api';

const TechnicalDataHistory = () => {
  const [history, setHistory] = useState([]);

  useEffect(() => {
    const loadHistory = async () => {
      const loadedHistory = await getTechnicalDataHistory(); // 🔁 bonne fonction et clé utilisée

      // Trier l'historique par date, du plus récent au plus ancien
      const sortedHistory = loadedHistory.sort(
        (a, b) => new Date(b.timestamp) - new Date(a.timestamp)
      );

      // Filtrer les entrées pour ne conserver que celles qui ont changé par rapport à la précédente
      const filteredHistory = [];
      let previousEntry = null;

      const stateChanged = (entry, previousEntry) => {
        if (!previousEntry) return true;

        const currentSystems = entry.systemStatuses || [];
        const previousSystems = previousEntry.systemStatuses || [];

        if (currentSystems.length !== previousSystems.length) return true;

        for (let i = 0; i < currentSystems.length; i++) {
          const currentSystem = currentSystems[i];
          const previousSystem = previousSystems[i];

          const currentPumps = currentSystem.pumps || [];
          const previousPumps = previousSystem.pumps || [];
          if (currentPumps.length !== previousPumps.length) return true;

          for (let j = 0; j < currentPumps.length; j++) {
            if (currentPumps[j]?.status !== previousPumps[j]?.status) {
              return true;
            }
          }

          const currentValves = currentSystem.valves || [];
          const previousValves = previousSystem.valves || [];
          if (currentValves.length !== previousValves.length) return true;

          for (let j = 0; j < currentValves.length; j++) {
            if (currentValves[j]?.status !== previousValves[j]?.status) {
              return true;
            }
          }
        }

        if (
          entry.temperature !== previousEntry.temperature ||
          entry.airHumidity !== previousEntry.airHumidity ||
          entry.soilMoisture !== previousEntry.soilMoisture ||
          entry.isRaining !== previousEntry.isRaining ||
          entry.waterLevel !== previousEntry.waterLevel
        ) {
          return true;
        }

        return false;
      };

      // Appliquez le filtrage sur les entrées chargées
      for (const entry of sortedHistory) {
        if (stateChanged(entry, previousEntry)) {
          filteredHistory.push(entry);
          previousEntry = entry;
        }
      }

      setHistory(filteredHistory); // Mettre à jour l'état avec l'historique filtré
    };

    loadHistory(); // Appeler la fonction pour charger l'historique dès que le composant est monté
  }, []);

  const handleResetHistory = async () => {
    await resetTechnicalData(); // Réinitialisation de l'historique
    setHistory([]); // Vider l'état de l'historique dans le composant
  };

  return (
    <Box sx={{ p: 4, backgroundColor: '#f5f6fa', minHeight: '100vh' }}>
      <Typography variant="h3" sx={{ textAlign: 'center', mb: 4, color: '#2c3e50', fontWeight: 'bold' }}>
        Historique des Données Techniques
      </Typography>

      <Box sx={{ display: 'flex', justifyContent: 'flex-end', mb: 3 }}>
        <Button 
          variant="contained" 
          color="error"
          startIcon={<DeleteIcon />}
          onClick={handleResetHistory}
          disabled={history.length === 0}
          sx={{ height: 'fit-content' }}
        >
          Supprimer l'historique
        </Button>
      </Box>

      {history.length === 0 ? (
        <Typography variant="body1" sx={{ mt: 2, textAlign: 'center' }}>
          Aucune donnée historique disponible
        </Typography>
      ) : (
        history.map((entry, index) => (
          <Accordion key={index} sx={{ mb: 3 }}>
            <AccordionSummary expandIcon={<ExpandMoreIcon />}>
              <Typography sx={{ fontWeight: 'bold' }}>
                Sauvegarde le {new Date(entry.timestamp).toLocaleString('fr-FR')}
              </Typography>
            </AccordionSummary>
            <AccordionDetails>
              <TableContainer component={Paper}>
                <Table>
                  <TableHead>
                    <TableRow>
                      <TableCell align="center">Système</TableCell>
                      <TableCell align="center">Pompes</TableCell>
                      <TableCell align="center">Vannes</TableCell>
                      <TableCell align="right">Température Air (°C)</TableCell>
                      <TableCell align="right">Humidité Air (%)</TableCell>
                      <TableCell align="right">Humidité Sol (%)</TableCell>
                      <TableCell align="right">Pluie</TableCell>
                      <TableCell align="right">Niveau d'Eau (L)</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {entry.systemStatuses?.map((system, systemIndex) => (
                      <TableRow key={`${index}-${systemIndex}`}>
                        <TableCell align="center" sx={{ fontWeight: 'bold' }}>
                          {system.name}
                        </TableCell>
                        <TableCell align="center">
                          {system.pumps?.map((pump, pumpIndex) => (
                            <Box key={pumpIndex} sx={{ mb: 1 }}>
                              <Chip
                                label={`${pump.name}: ${pump.status}`}
                                size="small"
                                color={pump.status === 'active' ? 'success' : 'error'}
                                sx={{ width: '100%', justifyContent: 'center' }}
                              />
                            </Box>
                          ))}
                        </TableCell>
                        <TableCell align="center">
                          {system.pumps?.flatMap(pump => 
                            pump.valves?.map((valve, valveIndex) => (
                              <Box key={valveIndex} sx={{ mb: 1 }}>
                                <Chip
                                  label={`${valve.name}: ${valve.status}`}
                                  size="small"
                                  color={valve.status === 'active' ? 'success' : 'error'}
                                  variant="outlined"
                                  sx={{ width: '100%', justifyContent: 'center' }}
                                />
                              </Box>
                            )) || []
                          )}
                        </TableCell>
                        {systemIndex === 0 && (
                          <>
                            <TableCell align="right" rowSpan={entry.systemStatuses.length}>
                              {entry.temperature}
                            </TableCell>
                            <TableCell align="right" rowSpan={entry.systemStatuses.length}>
                              {entry.airHumidity}
                            </TableCell>
                            <TableCell align="right" rowSpan={entry.systemStatuses.length}>
                              {entry.soilMoisture}
                            </TableCell>
                            <TableCell align="center" rowSpan={entry.systemStatuses.length}>
                              {entry.isRaining ? '🌧️ Oui' : '☀️ Non'}
                            </TableCell>
                            <TableCell align="right" rowSpan={entry.systemStatuses.length}>
                              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end' }}>
                                <Water fontSize="small" sx={{ mr: 1 }} />
                                {entry.waterLevel}L
                              </Box>
                            </TableCell>
                          </>
                        )}
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            </AccordionDetails>
          </Accordion>
        ))
      )}
    </Box>
  );
};

export default TechnicalDataHistory;
