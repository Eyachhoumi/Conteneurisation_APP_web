import React, { useState } from 'react';
import SettingsIcon from '@mui/icons-material/Settings';
import { Link, useLocation } from 'react-router-dom';
import { 
  Drawer, List, ListItem, ListItemButton, 
  ListItemIcon, ListItemText, Divider, Box, Collapse, IconButton
} from '@mui/material';
import {
  Dashboard as DashboardIcon,
  EventNote as ProgrammingIcon,
  TouchApp as ManualIcon,
  History as HistoryIcon,
  ExpandLess, ExpandMore,
  Opacity as WaterIcon,
  Schedule as ScheduleIcon,
  DataArray as DataIcon
} from '@mui/icons-material';
import RepeatIcon from '@mui/icons-material/Repeat';
import MenuIcon from '@mui/icons-material/Menu';
import useMediaQuery from '@mui/material/useMediaQuery';
import BuildCircleIcon from '@mui/icons-material/BuildCircle';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import WaterDropIcon from '@mui/icons-material/WaterDrop';


const Sidebar = () => {
  const location = useLocation();
  const [openProg, setOpenProg] = useState(false);
  const [openAutomatic, setOpenAutomatic] = useState(false);
  const [openHistory, setOpenHistory] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const isMobile = useMediaQuery('(max-width: 768px)');

  const handleHistoryClick = () => setOpenHistory(!openHistory);
  const handleProgClick = () => setOpenProg(!openProg);
  const handleAutomaticClick = () => setOpenAutomatic(!openAutomatic);
  const toggleDrawer = () => setMobileOpen(!mobileOpen);

  const drawerContent = (
    
    <>
    
      <Box sx={{ p: 5, textAlign: 'center' }}>
        <h2>🌱 Smart Irrigation </h2>
      </Box>
      <Divider />

      <List>
        {/* Dashboard */}
        <ListItem disablePadding selected={location.pathname === '/'}>
          <ListItemButton component={Link} to="/">
            <ListItemIcon sx={{ color: 'white' }}>
              <DashboardIcon />
            </ListItemIcon>
            <ListItemText primary="Dashboard " />
          </ListItemButton>
        </ListItem>

        {/* Section Programmation */}
        <ListItemButton onClick={handleProgClick}>
          <ListItemIcon sx={{ color: 'white' }}>
            <ProgrammingIcon />
          </ListItemIcon>
          <ListItemText primary="Programmation" />
          {openProg ? <ExpandLess sx={{ color: 'white' }} /> : <ExpandMore sx={{ color: 'white' }} />}
        </ListItemButton>

        <Collapse in={openProg} timeout="auto" unmountOnExit>
          <List component="div" disablePadding>
           {/* <ListItemButton onClick={handleAutomaticClick} sx={{ pl: 4 }}>
            <ListItemIcon sx={{ color: 'white' }}>
                <RepeatIcon />
              </ListItemIcon>
              <ListItemText primary="Automatique" />
              {openAutomatic ? <ExpandLess sx={{ color: 'white' }} /> : <ExpandMore sx={{ color: 'white' }} />}
            </ListItemButton>

            <Collapse in={openAutomatic} timeout="auto" unmountOnExit>
              <List component="div" disablePadding>
                <ListItemButton 
                  component={Link} 
                  to="/automatic/auto"
                  selected={location.pathname === '/automatic/auto'}
                  sx={{ pl: 6 }}
                  onClick={isMobile ? toggleDrawer : null}
                >
                  <ListItemIcon sx={{ color: 'white' }}>
                  <BuildCircleIcon   />
                  </ListItemIcon>
                  <ListItemText primary="Programmation automatique" />
                </ListItemButton>
              
                <ListItemButton 
                  component={Link} 
                  to="/automatic/calendar"
                  selected={location.pathname === '/automatic/calendar'}
                  sx={{ pl: 6 }}
                  onClick={isMobile ? toggleDrawer : null}
                >
                  <ListItemIcon sx={{ color: 'white' }}>
                    <AccessTimeIcon />
                  </ListItemIcon>
                  <ListItemText primary="Programmation Calendrier" />
                </ListItemButton>
              </List>
            </Collapse>*/} 
        <Collapse in={openProg} timeout="auto" unmountOnExit>
          <List component="div" disablePadding>
            <ListItemButton 
              component={Link} 
              to="/auto"
              selected={location.pathname === '/auto'}
              sx={{ pl: 4 }}
              onClick={isMobile ? toggleDrawer : null}
            >
              <ListItemIcon sx={{ color: 'white' }}>
                <WaterIcon />
              </ListItemIcon>
              <ListItemText primary=" Contrôle Automatique " />
            </ListItemButton>
              </List>
            </Collapse>
            
            <Collapse in={openProg} timeout="auto" unmountOnExit>
          <List component="div" disablePadding>
            <ListItemButton 
              component={Link} 
              to="/calendar"
              selected={location.pathname === '/calendar'}
              sx={{ pl: 4 }}
              onClick={isMobile ? toggleDrawer : null}
            >
              <ListItemIcon sx={{ color: 'white' }}>
                <AccessTimeIcon />
              </ListItemIcon>
              <ListItemText primary=" Contrôle Planifié " />
            </ListItemButton>
              </List>
            </Collapse>
           

            <Collapse in={openProg} timeout="ManualControl" unmountOnExit>
          <List component="div" disablePadding>
            <ListItemButton 
              component={Link} 
              to="/manual"
              selected={location.pathname === '/manual'}
              sx={{ pl: 4 }}
              onClick={isMobile ? toggleDrawer : null}
            >
              <ListItemIcon sx={{ color: 'white' }}>
                <ManualIcon />
              </ListItemIcon>
              <ListItemText primary="Contrôle Manuel" />
            </ListItemButton>
              </List>
            </Collapse>
          </List>
        </Collapse>
        
<ListItemButton 
  component={Link}
  to="/consommation"
  selected={location.pathname === '/consommation'}
  onClick={isMobile ? toggleDrawer : null}
>
  <ListItemIcon sx={{ color: 'white' }}>
    <WaterDropIcon /> {/* ou tout autre icône selon ta préférence */}
  </ListItemIcon>
  <ListItemText primary="Consommation" />
</ListItemButton>

      {/* Historique */}
<ListItemButton 
  component={Link}
  to="/programming-history"
  selected={location.pathname === 'programming-history'}
  onClick={isMobile ? toggleDrawer : null}
>
  <ListItemIcon sx={{ color: 'white' }}>
    <HistoryIcon />
  </ListItemIcon>
  <ListItemText primary="Historique" />
</ListItemButton>





        {/* Settings 
        <ListItemButton component={Link} to="/settings" onClick={isMobile ? toggleDrawer : null}>
          <ListItemIcon sx={{ color: 'white' }}>
            <SettingsIcon />
          </ListItemIcon>
          <ListItemText primary="Paramètres" />
        </ListItemButton>*/}
      </List>
    </>
  );
  

  return (
    <>
      {isMobile && (
        <IconButton onClick={toggleDrawer} sx={{ color: 'black', position: 'absolute', top:10, left: 10 }}>
          <MenuIcon />
        </IconButton>
      )}
      <Drawer
      
        variant={isMobile ? 'temporary' : 'permanent'}
        open={isMobile ? mobileOpen : true}
        onClose={toggleDrawer}
        sx={{
          '& .MuiDrawer-paper': {
            width: 270,
            boxSizing: 'border-box',
            backgroundColor: '#1A2027',
            color: 'white'
          }
        }}
      >
        {drawerContent}
      </Drawer>
    </>
  );
};

export default Sidebar;
