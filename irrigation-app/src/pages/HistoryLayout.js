import { Outlet, Link, useLocation } from 'react-router-dom';
import { Tabs, Tab, Box } from '@mui/material';
import { Opacity, Schedule, DataArray } from '@mui/icons-material';

const HistoryLayout = () => {
  const location = useLocation();

  return (
    <Box sx={{ width: '100%' }}>
      
      
      <Outlet />
    </Box>
  );
};

export default HistoryLayout;