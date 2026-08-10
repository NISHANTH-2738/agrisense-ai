import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Layout } from './components/Layout';
import { Dashboard } from './pages/Dashboard';
import { Farms } from './pages/Farms';
import { Sensors } from './pages/Sensors';
import { Alerts } from './pages/Alerts';
import { Anomalies } from './pages/Anomalies';
import { Insights } from './pages/Insights';
import { Simulation } from './pages/Simulation';
import { System } from './pages/System';
import { RealTimeData } from './pages/RealTimeData';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<Dashboard />} />
          <Route path="farms" element={<Farms />} />
          <Route path="sensors" element={<Sensors />} />
          <Route path="alerts" element={<Alerts />} />
          <Route path="anomalies" element={<Anomalies />} />
          <Route path="insights" element={<Insights />} />
          <Route path="simulation" element={<Simulation />} />
          <Route path="system" element={<System />} />
          <Route path="realtime-data" element={<RealTimeData />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
