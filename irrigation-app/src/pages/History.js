import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import HistoryLayout from './HistoryLayout';
import WaterConsumptionHistory from './WaterConsumptionHistory';
import ProgrammingHistory from './ProgrammingHistory';
import TechnicalDataHistory from './TechnicalDataHistory';

const History = () => {
  return (
    <Routes>
      <Route element={<HistoryLayout />}>
        <Route path="water" element={<WaterConsumptionHistory />} />
        <Route path="programming" element={<ProgrammingHistory />} />
        <Route path="data" element={<TechnicalDataHistory />} />
        <Route index element={<Navigate to="water" replace />} />
      </Route>
    </Routes>
  );
};

export default History;