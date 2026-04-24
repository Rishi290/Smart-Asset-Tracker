import { ref, push, set } from 'firebase/database';
import { db } from '../firebase/config';

/**
 * Seeds demo sensor history and alert data for a given asset.
 * Generates 48 sensor snapshots (24 hours × every 30 min) and 8-10 alerts.
 */
export const seedDemoData = async (assetId) => {
  if (!assetId) throw new Error('assetId required');

  const now = Date.now();
  const THIRTY_MIN = 30 * 60 * 1000;

  // ── Sensor History (48 entries, last 24h) ──
  const historyRef = ref(db, `assets/${assetId}/sensorHistory`);
  const historyPromises = [];

  for (let i = 47; i >= 0; i--) {
    const timestamp = now - i * THIRTY_MIN;
    const hour = new Date(timestamp).getHours();

    // Simulate realistic temperature curve (cooler at night, warmer during day)
    const baseTemp = 22 + 8 * Math.sin(((hour - 6) / 24) * Math.PI * 2);
    const temperature = Math.round((baseTemp + (Math.random() - 0.5) * 3) * 10) / 10;

    // Humidity inversely correlated with temperature
    const baseHumidity = 65 - 15 * Math.sin(((hour - 6) / 24) * Math.PI * 2);
    const humidity = Math.round(Math.max(30, Math.min(90, baseHumidity + (Math.random() - 0.5) * 10)));

    // Accelerometer — mostly stable with occasional spikes
    const accX = Math.round((Math.random() - 0.5) * 0.1 * 100) / 100;
    const accY = Math.round((Math.random() - 0.5) * 0.1 * 100) / 100;
    const accZ = Math.round((0.98 + (Math.random() - 0.5) * 0.04) * 100) / 100;

    const entry = {
      timestamp,
      temperature,
      humidity,
      accX,
      accY,
      accZ,
    };

    const newRef = push(historyRef);
    historyPromises.push(set(newRef, entry));
  }

  // ── Alerts (10 sample events) ──
  const alertsRef = ref(db, `assets/${assetId}/alerts`);
  const sampleAlerts = [
    { offsetHours: 1, type: 'env', severity: 'warning', message: 'Temperature exceeded 38°C threshold' },
    { offsetHours: 2, type: 'motion', severity: 'warning', message: 'Sudden impact detected — possible fall' },
    { offsetHours: 3.5, type: 'rfid', severity: 'info', message: 'RFID tag scanned: E2000019 (Authorized)' },
    { offsetHours: 5, type: 'theft', severity: 'critical', message: 'Asset moved outside geofence boundary' },
    { offsetHours: 7, type: 'tamper', severity: 'critical', message: 'Hall sensor triggered — case opened' },
    { offsetHours: 9, type: 'env', severity: 'warning', message: 'Humidity dropped below 35% threshold' },
    { offsetHours: 12, type: 'rfid', severity: 'warning', message: 'Unauthorized RFID tag scanned: FF00A3B2' },
    { offsetHours: 16, type: 'motion', severity: 'info', message: 'Vibration detected — within normal range' },
    { offsetHours: 20, type: 'env', severity: 'info', message: 'Temperature returned to normal range' },
    { offsetHours: 23, type: 'theft', severity: 'critical', message: 'GPS signal lost — possible jamming detected' },
  ];

  const alertPromises = sampleAlerts.map((a) => {
    const timestamp = now - a.offsetHours * 60 * 60 * 1000;
    const newRef = push(alertsRef);
    return set(newRef, {
      timestamp,
      type: a.type,
      severity: a.severity,
      message: a.message,
      resolved: false,
    });
  });

  await Promise.all([...historyPromises, ...alertPromises]);
  return { sensorEntries: 48, alertEntries: sampleAlerts.length };
};
