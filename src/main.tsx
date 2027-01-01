import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
// Tokens and base styles. src/index.ts imports them too, but package.json's
// sideEffects lets the production build drop that import.
import './global.css';
import App from './App.tsx';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>
);
