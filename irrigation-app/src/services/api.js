import { getDatabase, ref, set } from 'firebase/database';

/**
 * Met à jour le heartbeat dans Firebase
 * @param {Object} data - Données du heartbeat (timestamp, status)
 */
export const updateHeartbeat = async (data) => {
  const db = getDatabase();
  const heartbeatRef = ref(db, 'heartbeat/esp32');
  try {
    await set(heartbeatRef, data);
    console.log('✅ Heartbeat mis à jour avec succès');
  } catch (error) {
    console.error('❌ Erreur lors de la mise à jour du heartbeat :', error);
  }
};


export const HistoryAPI = {
  async saveFullState(data) {
    try {
      const history = JSON.parse(localStorage.getItem('schedulingHistory') || '[]');
      history.push(data);
      localStorage.setItem('schedulingHistory', JSON.stringify(history));
      return true;
    } catch (error) {
      throw new Error('Erreur de sauvegarde');
    }
  },

  async getHistory() {
    try {
      return JSON.parse(localStorage.getItem('schedulingHistory') || '[]');
    } catch (error) {
      throw new Error('Erreur de chargement');
    }
  },

  async clearHistory() {
    try {
      localStorage.removeItem('schedulingHistory');
      return true;
    } catch (error) {
      throw new Error('Erreur de suppression');
    }
  }
};


  













const TECHNICAL_KEY = 'technicalDataHistory'; // Nouvelle clé de stockage
const MAX_HISTORY_LENGTH = 100; // par exemple : garder les 100 derniers enregistrements

export const getTechnicalDataHistory = async () => {
  try {
    return JSON.parse(localStorage.getItem(TECHNICAL_KEY)) || [];
  } catch (error) {
    return [];
  }
};

export const saveTechnicalData = (newData) => {
  let history = JSON.parse(localStorage.getItem(TECHNICAL_KEY)) || [];

  // Vérifier si la dernière entrée est la même que la nouvelle donnée
  const lastEntry = history[history.length - 1];
  if (
    lastEntry &&
    lastEntry.temperature === newData.temperature &&
    lastEntry.airHumidity === newData.airHumidity &&
    lastEntry.soilMoisture === newData.soilMoisture &&
    lastEntry.isRaining === newData.isRaining &&
    lastEntry.waterLevel === newData.waterLevel
  ) {
    // Si les données sont identiques, ne pas ajouter de nouvelles données
    return;
  }

  // Ajouter la nouvelle donnée à l'historique
  history.push({
    ...newData,
    timestamp: new Date().toISOString()
  });

  // Garde uniquement les N derniers enregistrements
  if (history.length > MAX_HISTORY_LENGTH) {
    history = history.slice(history.length - MAX_HISTORY_LENGTH);
  }

  localStorage.setItem(TECHNICAL_KEY, JSON.stringify(history));
};

export const resetTechnicalData = () => {
  localStorage.removeItem(TECHNICAL_KEY);
  return { success: true };
};

