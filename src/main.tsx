import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import { ProgressProvider } from './progress/ProgressContext';
import { setUpOffline } from './offline';
import './styles/app.css';
import './styles/practice.css';
import './styles/kid.css';

setUpOffline();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ProgressProvider>
      <App />
    </ProgressProvider>
  </StrictMode>,
);
