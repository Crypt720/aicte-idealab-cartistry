import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './styles/tokens.css';
import './styles/animations.css';
import './styles/global.css';
import './styles/components.css';
import './styles/pages.css';
import './styles/phase3.css';
import './styles/phase4.css';
import './styles/phase5.css';
import App from './App.jsx';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>
);
