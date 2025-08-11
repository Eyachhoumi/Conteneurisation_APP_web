import { React } from 'react'; 
import { BrowserRouter as Router, Route, Routes } from 'react-router-dom';
import { Box } from '@mui/material';
import Sidebar from './components/Sidebar';
import Dashboard from './pages/Dashboard';
import AutoProgramming from './pages/AutomaticControl';
import ManualControl from './pages/ManualControl';
import ProgrammingHistory from './pages/ProgrammingHistory';
import History from './pages/History';
import Settings from './pages/Settings';
import CalendarPage from './pages/calendar';
import { DevicesProvider } from './pages/DevicesContext';
import RealTimeConsumption from './pages/consommation';

function App() {
  return (
    <Router>
      <DevicesProvider>
      <Box sx={{ display: 'flex' }}>
        <Sidebar />

        <Box
          component="main"
          sx={{
            flexGrow: 1,
            p: 3,
            marginLeft: { xs: 0, md: '240px' },
            width: { xs: '100%', md: 'calc(100% - 240px)' },
            minHeight: '100vh',
            backgroundColor: '#f5f5f5',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center'
          }}
        >
          <Routes>
            <Route path="/" element={<Dashboard />} />            
            <Route path="/automatic">
              <Route path="auto" element={<AutoProgramming />} />
              <Route path="calendar" element={<CalendarPage />} />
            </Route>
            <Route path="auto" element={<AutoProgramming />} />
            <Route path="calendar" element={<CalendarPage />} />
            <Route path="/manual"element={<ManualControl />}/>
            <Route path="/history/*" element={<History />} />
            <Route path="/settings" element={<Settings />} />
            <Route path="/programming-history" element={<ProgrammingHistory />} />
            <Route path="/consommation" element={<RealTimeConsumption />} />
          </Routes>
        </Box>
      </Box>
      </DevicesProvider>
    </Router>
  );
}

export default App;
