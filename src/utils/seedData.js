/**
 * Firebase RTDB Seed Script
 * Writes realistic demo data for a single asset with all sensors working.
 * Run from browser console or via the app.
 * 
 * Uses the Firebase REST API with no auth (requires rules to allow writes
 * or use the Firebase emulator). If your rules require auth, run this
 * through the app's seeder utility instead.
 */

const DB_URL = 'https://assesttracker-20a2d-default-rtdb.asia-southeast1.firebasedatabase.app';
const ASSET_ID = 'ESP32-ALPHA-01';

// ── Realistic live sensor data ──
const liveData = {
  hall: "OPEN",
  humidity: 61.2,
  latitude: 28.4673,
  longitude: 77.5144,
  movement: "NORMAL",
  signal: -44,
  status: "SAFE",
  temperature: 32.4
};

// ── Asset metadata ──
const metaData = {
  name: 'Warehouse Sensor Alpha',
  type: 'ESP32',
  location: 'Alpha 2, Gr. Noida',
  addedAt: Date.now() - (7 * 24 * 60 * 60 * 1000), // 7 days ago
  owner: '__USER_UID__',  // placeholder, will be replaced
  source: {
    address: 'Alpha 2, Greater Noida, UP, India',
    lat: 28.4673,
    lng: 77.5144,
    name: 'Alpha 2, Gr. Noida',
  },
  destination: {
    address: 'Mumbai, Maharashtra, India',
    lat: 19.0760,
    lng: 72.8777,
    name: 'Mumbai',
  },
};

// ── Generate 24 hours of sensor history (every 30 min = 48 entries) ──
function generateSensorHistory() {
  const history = {};
  const now = Date.now();
  const entries = 48;
  const intervalMs = 30 * 60 * 1000; // 30 minutes

  for (let i = 0; i < entries; i++) {
    const timestamp = now - ((entries - 1 - i) * intervalMs);
    const hourOfDay = new Date(timestamp).getHours();
    
    // Realistic temperature curve: cooler at night (22-26°C), warmer midday (30-36°C)
    const baseTemp = 24 + 8 * Math.sin((hourOfDay - 6) * Math.PI / 12);
    const temperature = parseFloat((baseTemp + (Math.random() * 2 - 1)).toFixed(1));
    
    // Humidity inversely correlated with temperature
    const baseHumidity = 72 - 15 * Math.sin((hourOfDay - 6) * Math.PI / 12);
    const humidity = parseFloat((baseHumidity + (Math.random() * 4 - 2)).toFixed(1));

    const key = `entry_${String(i).padStart(3, '0')}`;
    history[key] = { timestamp, temperature, humidity };
  }

  return history;
}

// ── Generate realistic alerts ──
function generateAlerts() {
  const now = Date.now();
  return {
    alert_001: {
      timestamp: now - (6 * 60 * 60 * 1000),  // 6h ago
      severity: 'warning',
      type: 'temperature',
      message: 'Temperature exceeded 35°C threshold (35.8°C detected)',
      resolved: true,
    },
    alert_003: {
      timestamp: now - (2 * 60 * 60 * 1000),  // 2h ago
      severity: 'critical',
      type: 'motion',
      message: 'Sudden motion spike detected — possible impact event',
      resolved: false,
    },
    alert_004: {
      timestamp: now - (45 * 60 * 1000),  // 45 min ago
      severity: 'warning',
      type: 'humidity',
      message: 'Humidity dropped below 40% threshold (38.2% detected)',
      resolved: false,
    },
    alert_005: {
      timestamp: now - (15 * 60 * 1000),  // 15 min ago
      severity: 'info',
      type: 'gps',
      message: 'Asset GPS position updated — location lock acquired',
      resolved: false,
    },
  };
}

// Export for use in the app
export { ASSET_ID, liveData, metaData, generateSensorHistory, generateAlerts };
