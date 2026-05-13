import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { startArduinoSync } from './services/arduinoSync'

// Start the Arduino ↔ Dashboard sync service.
// This mirrors ESP8266 data from /HealthcareAssets/ into /assets/{id}/live/
// so the dashboard can display real-time sensor readings.
startArduinoSync();

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
