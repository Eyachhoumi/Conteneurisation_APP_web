{/*import React, { useEffect, useState } from 'react';
import { Line } from 'react-chartjs-2';
import {  Typography } from '@mui/material';

import { Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend } from 'chart.js';
import { getHistory, deleteHistory } from '../services/api'; // Ajoute une fonction deleteHistory dans ton service API
ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend);

const WaterHistory = () => {
  const [history, setHistory] = useState([]);
  const [lastProgramming, setLastProgramming] = useState(null);  // Pour stocker la dernière programmation
  const [currentDateTime, setCurrentDateTime] = useState("");   // Pour stocker l'heure et la date actuelles

  useEffect(() => {
    const loadHistory = async () => {
      const data = await getHistory();
      setHistory(data);

      // Récupérer la dernière programmation
      const lastProg = data.length > 0 ? data[data.length - 1] : null;
      setLastProgramming(lastProg);

      // Mettre à jour l'heure et la date actuelles
      const currentDate = new Date();
      const formattedDate = currentDate.toLocaleString();  // Format de date et heure
      setCurrentDateTime(formattedDate);
    };
    loadHistory();
  }, []);

  const handleDeleteHistory = async () => {
    try {
      // Appelle une API pour supprimer l'historique
      await deleteHistory();
      setHistory([]); // Vide l'historique localement après suppression
      alert('L\'historique a été supprimé avec succès');
    } catch (error) {
      console.error('Erreur lors de la suppression de l\'historique:', error);
      alert('Une erreur est survenue lors de la suppression de l\'historique');
    }
  };

  const chartData = {
    labels: history.map(entry => {
      const date = entry.date || new Date().toLocaleDateString();  // Si pas de date, utiliser la date d'aujourd'hui
      const time = entry.time || new Date().toLocaleTimeString();  // Si pas d'heure, utiliser l'heure actuelle
      return `${date} ${time}`;
    }),
    datasets: [{
      label: 'Consommation Totale (L)',
      data: history.map(entry => entry.totalConsumption),
      borderColor: '#3B82F6',
      tension: 0.1
    }]
  };

  return (
    <div style={{ 
      padding: '20px 10px', // Padding réduit sur mobile
      maxWidth: '1200px',
      margin: '0 auto',
      width: '100%', // Changé de 100vw
      minHeight: '100vh', // Au lieu de height fixe
      boxSizing: 'border-box',
      backgroundColor: '#f8f9fa',
      overflowX: 'hidden'
    }}>
      
      <Typography variant="h3" sx={{ 
              textAlign: 'center', 
              mb: 4,
              fontWeight: 'bold',
              color: '#2c3e50'
            }}>
          Historique de Consommation
      </Typography>
        
      

      <div style={{ marginBottom: '20px', color: '#6c757d' }}>
        <strong>Dernière Programmation:</strong> 
        {lastProgramming ? `${lastProgramming.date || new Date().toLocaleDateString()} ${lastProgramming.time || new Date().toLocaleTimeString()} - Total: ${lastProgramming.totalConsumption}L` : "Aucune programmation"}
      </div>
      <div style={{ marginBottom: '20px', color: '#6c757d' }}>
        <strong>Date et Heure Actuelles:</strong> {currentDateTime}
      </div>

      <div style={{ 
         backgroundColor: 'white',
         borderRadius: '15px',
         padding: '15px',
         boxShadow: '0 4px 6px rgba(0,0,0,0.1)',
         height: '60vh', // Hauteur ajustée
         marginBottom: '20px'
      }}>
        <Line
          data={chartData}
          options={{
            responsive: true,
            maintainAspectRatio: false, // Permet d'utiliser la hauteur personnalisée
            plugins: {
              legend: { position: 'top' },
              title: { 
                display: true, 
                text: 'Évolution Journalière',
                font: { size: 16 }
              }
            }
          }}
        />
      </div>

      <div style={{ 
          backgroundColor: 'white',
          borderRadius: '15px',
          padding: '15px',
          boxShadow: '0 4px 6px rgba(0,0,0,0.05)'
        }}>
          <h2 style={{ 
            color: '#2c3e50', 
            marginBottom: '15px',
            fontSize: '1.25rem' // Taille réduite
          }}>
            Détails des Entrées
          </h2>
        {history.map((entry, index) => (
          <div key={index} style={{ 
            margin: '10px 0',
            padding: '15px',
            backgroundColor: '#f8f9fa',
            borderRadius: '8px',
            overflowWrap: 'break-word' 
          }}>
            <strong style={{ color: '#3B82F6' }}>
              {entry.date || new Date().toLocaleDateString()} {entry.time || new Date().toLocaleTimeString()}
            </strong> - 
            <span style={{ marginLeft: '10px' }}>
              Total: {entry.totalConsumption}L
            </span>
            <div style={{ marginTop: '10px' }}>
              {entry.details.map(pump => (
                <div key={pump.id} style={{ color: '#6c757d' }}>
                  {pump.name}: {pump.consumption}L
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      <div style={{ textAlign: 'center', marginTop: '20px 0',  padding: '0 10px'  }}>
        <button 
          onClick={handleDeleteHistory} 
          style={{
            padding: '10px 20px',
            fontSize: '0.9rem', // Taille réduite
            width: '100%', // Pleine largeur sur mobile
            maxWidth: '300px',
            backgroundColor: '#dc3545',
            color: 'white',
            border: 'none',
            borderRadius: '5px',
            cursor: 'pointer'
          }}
        >
          Supprimer l'historique
        </button>
      </div>
    </div>
  );
};

export default WaterHistory;*/}