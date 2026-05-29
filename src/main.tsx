import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';

// Silence benign sandbox-related WebSocket and HMR connection error alerts to keep the preview uninterrupted
window.addEventListener('unhandledrejection', (event) => {
  const reasonMsg = event.reason?.message || '';
  if (
    reasonMsg.includes('WebSocket') || 
    reasonMsg.includes('websocket') ||
    reasonMsg.includes('HMR') ||
    String(event.reason).includes('WebSocket') ||
    String(event.reason).includes('websocket')
  ) {
    event.preventDefault();
    event.stopImmediatePropagation();
    console.debug("Silenced sandboxed WebSocket unhandled rejection:", event.reason);
  }
});

window.addEventListener('error', (event) => {
  const errorMsg = event.message || '';
  if (
    errorMsg.includes('WebSocket') || 
    errorMsg.includes('websocket') ||
    errorMsg.includes('HMR')
  ) {
    event.preventDefault();
    event.stopImmediatePropagation();
    console.debug("Silenced sandboxed WebSocket error event:", event.message);
  }
});

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
