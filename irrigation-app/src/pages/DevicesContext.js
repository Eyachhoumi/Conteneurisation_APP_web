// DevicesContext.js
import React, { createContext, useState, useContext, useEffect } from 'react';

const DevicesContext = createContext();

export const DevicesProvider = ({ children }) => {
        const [sensorData, setSensorData] = useState({
        'esp-001': { humidity: 0, temperature: 0 }, // Valeurs par défaut
        'esp-002': { humidity: 0, temperature: 0 },
        'esp-003': { humidity: 0, temperature: 0 }
      });
    const [history, setHistory] = useState([]);

  const [systems, setSystems] = useState([{
    id: 1,
    name: "Système N°1",
    espId: "esp-001",
    automation: {
        enabled: false,
        threshold: 40,
        actuators: []
      },
    pumps: [
      {
        id: 1,
        name: "Pompe ",
        status: 'active',
        valves: [
          { id: 1, name: "Vanne ", status: 'active' },
        ]
      },
      
    ]
  },
  {
    id: 2,
    name: "Système N°2",
    espId: "esp-002",
    automation: {
        enabled: false,
        threshold: 40,
        actuators: []
      },
    pumps: [
      {
        id: 3,
        name: "Pompe Arrosage 1",
        status: 'active',
        valves: [
          { id: 5, name: "Vanne N°1", status: 'active' },
          { id: 6, name: "Vanne N°2", status: 'active' }
        ]
      },
      {
        id: 4,
        name: "Pompe Arrosage 2",
        status: 'inactive',
        valves: [
          { id: 7, name: "Vanne N°1", status: 'inactive' },
          { id: 8, name: "Vanne N°2", status: 'inactive' }
        ]
      }
    ]
  },
  {
    id: 3,
    name: "Système N°3",
    espId: "esp-003",
    automation: {
        enabled: false,
        threshold: 40,
        actuators: []
      },
    pumps: [
      {
        id: 5,
        name: "Pompe N°1",
        status: 'inactive',
        valves: [
          { id: 9, name: "Vanne N°1", status: 'inactive' },
          { id: 10, name: "Vanne N°2", status: 'inactive' }
        ]
      },
      {
        id: 6,
        name: "Pompe N°2",
        status: 'inactive',
        valves: [
          { id: 11, name: "Vanne N°1", status: 'inactive' },
          { id: 12, name: "Vanne N°2", status: 'inactive' }
        ]
      }
    ]
  }]); 
      // Simuler la récupération des données des capteurs
      useEffect(() => {
        const fetchSensorData =  () => {
          // Remplacer par votre appel API réel
          const mockData = {
            'esp-001': { humidity: 40, temperature: 25 },
            'esp-002': { humidity: 55, temperature: 22 },
            'esp-003': { humidity: 60, temperature: 20 }
      };
      setSensorData(prev => ({ ...prev, ...mockData }));
        };
        
        const interval = setInterval(fetchSensorData, 5000); // Mise à jour toutes les 5s
        fetchSensorData();
        return () => clearInterval(interval);
      }, []);
    
      // Vérification automatique des seuils
      useEffect(() => {
        systems.forEach(system => {
          const currentHumidity = sensorData[system.espId]?.humidity;
          const threshold = system.automation.threshold;
          
          if (currentHumidity <= threshold && system.automation.enabled) {
            // Activer les actionneurs sélectionnés
            system.automation.actuators.forEach(actuatorId => {
              const actuator = system.pumps.flatMap(p => [
                ...p.valves,
                { id: p.id, type: 'pump' }
              ]).find(a => a.id === actuatorId);
              
              if (actuator) {
                updateDeviceStatus(
                  system.id,
                  actuator.type === 'pump' ? actuator.id : undefined,
                  actuator.type === 'electrovalve' ? actuator.id : undefined,
                  'active'
                );
              }
            });
          } else {
            // Désactiver tous les actionneurs
            system.pumps.forEach(pump => {
              updateDeviceStatus(system.id, pump.id, undefined, 'inactive');
              pump.valves.forEach(valve => {
                updateDeviceStatus(system.id, pump.id, valve.id, 'inactive');
              });
            });
          }
        });
      }, [sensorData, systems]);


      
  const updateAutomationSettings = (systemId, settings) => {
    setSystems(prev => {
      const updated = prev.map(system => 
        system.id === systemId ? {
          ...system,
          automation: {
            ...system.automation,
            ...settings
          }
        } : system
      );
      localStorage.setItem('systems', JSON.stringify(updated));
      return updated;
    });
  };
// Charger l'historique au démarrage
useEffect(() => {
    const savedHistory = JSON.parse(localStorage.getItem('sessions')) || [];
    setHistory(savedHistory);
  }, []);

  const addHistory = (entry) => {
    setHistory(prev => {
      const newHistory = [...prev, entry];
      localStorage.setItem('sessions', JSON.stringify(newHistory));
      return newHistory;
    });
  };

 // Dans DevicesContext.js
const updateDeviceStatus = (systemId, pumpId, valveId, status) => {
    setSystems(prev => 
      prev.map(system => 
        system.id === systemId ? {
          ...system,
          pumps: system.pumps.map(pump => 
            pump.id === pumpId ? {
              ...pump,
              status: valveId ? pump.status : status,
              valves: valveId ? 
                pump.valves.map(valve => 
                  valve.id === valveId ? { ...valve, status } : valve
                ) 
                : pump.valves
            } : pump
          )
        } : system
      )
    );
  };

  return (
    <DevicesContext.Provider value={{ 
        systems, 
        history,
        updateDeviceStatus,
        updateAutomationSettings,
        addHistory 
      }}>
        {children}
      </DevicesContext.Provider>
  );
};

export const useDevices = () => useContext(DevicesContext);