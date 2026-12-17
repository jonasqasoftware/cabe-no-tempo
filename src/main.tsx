import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource-variable/outfit';
import './index.css';
import App from './App';
import { restaurants } from './data/restaurants';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App restaurants={restaurants} />
  </StrictMode>,
);
