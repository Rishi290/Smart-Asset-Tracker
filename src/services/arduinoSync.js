/**
 * Arduino → Dashboard Sync Service
 * 
 * Listens to the raw ESP8266/Arduino data at the Firebase path
 * (e.g., /HealthcareAssets/Hospital_Asset_01/) and mirrors it
 * into the dashboard's expected structure (/assets/{assetId}/live/).
 * 
 * This allows the Arduino code to stay unchanged while the web
 * dashboard reads from a normalised schema.
 */

import { ref, onValue, set, push, serverTimestamp } from 'firebase/database';
import { db } from '../firebase/config';

// Map of Arduino Firebase paths → web-app asset IDs.
// Each entry tells the sync service where the Arduino writes
// and which dashboard asset should receive the data.
const ARDUINO_ASSET_MAP = [
  {
    // The path in Firebase where the Arduino writes data
    arduinoPath: 'HealthcareAssets/Hospital_Asset_01',
    // The asset ID that the dashboard uses (must match what user registers)
    assetId: 'Hospital_Asset_01',
  },
  // Add more entries here if you have more Arduino devices:
  // { arduinoPath: 'HealthcareAssets/Hospital_Asset_02', assetId: 'Hospital_Asset_02' },
];

/**
 * Transform raw Arduino data into the dashboard's "live" schema.
 */
function transformArduinoData(raw) {
  if (!raw) return null;

  return {
    temperature: raw.temperature ?? null,
    humidity: raw.humidity ?? null,
    accel_x: raw.accelX ?? null,
    accel_y: raw.accelY ?? null,
    accel_z: raw.accelZ ?? null,
    latitude: raw.latitude ?? null,
    longitude: raw.longitude ?? null,
    distance: raw.distance ?? null,
    movement: raw.motionStatus ?? 'NORMAL',
    hallStatus: raw.hallStatus ?? 'CLOSED',
    finalStatus: raw.finalStatus ?? 'SAFE',
    lastUpdated: Date.now(),
  };
}

/**
 * Determine if an alert should be generated based on the Arduino data.
 * Returns an array of alert objects (may be empty).
 */
function generateAlerts(raw, assetId) {
  const alerts = [];
  const now = Date.now();

  // Theft Detection
  if (raw.finalStatus === 'THEFT DETECTED') {
    alerts.push({
      type: 'theft',
      severity: 'critical',
      message: `Theft detected! Asset ${assetId} has moved beyond safe zone (${raw.distance?.toFixed(1) || '?'}m away).`,
      timestamp: now,
      resolved: false,
    });
  }

  // Hall sensor breach
  if (raw.hallStatus === 'OPEN') {
    alerts.push({
      type: 'security',
      severity: 'critical',
      message: `Security breach: Hall sensor is OPEN on asset ${assetId}. Possible tampering.`,
      timestamp: now,
      resolved: false,
    });
  }

  // Fall Detection
  if (raw.motionStatus === 'FALL DETECTED') {
    alerts.push({
      type: 'motion',
      severity: 'critical',
      message: `Fall detected on asset ${assetId}! Immediate attention required.`,
      timestamp: now,
      resolved: false,
    });
  }

  // Asset Toppled
  if (raw.motionStatus === 'TOPPLED') {
    alerts.push({
      type: 'motion',
      severity: 'warning',
      message: `Asset ${assetId} has been toppled. Check physical orientation.`,
      timestamp: now,
      resolved: false,
    });
  }

  // High temperature (>40°C)
  if (typeof raw.temperature === 'number' && raw.temperature > 40) {
    alerts.push({
      type: 'temperature',
      severity: 'warning',
      message: `High temperature alert: ${raw.temperature}°C on asset ${assetId}.`,
      timestamp: now,
      resolved: false,
    });
  }

  // High humidity (>80%)
  if (typeof raw.humidity === 'number' && raw.humidity > 80) {
    alerts.push({
      type: 'humidity',
      severity: 'warning',
      message: `High humidity alert: ${raw.humidity}% on asset ${assetId}.`,
      timestamp: now,
      resolved: false,
    });
  }

  return alerts;
}

/**
 * Start syncing Arduino data into the dashboard structure.
 * Returns an unsubscribe function to stop all listeners.
 */
export function startArduinoSync() {
  const unsubscribes = [];

  // Track last alert timestamps to avoid duplicate alerts
  const lastAlertTimestamps = {};

  ARDUINO_ASSET_MAP.forEach(({ arduinoPath, assetId }) => {
    const arduinoRef = ref(db, arduinoPath);

    const unsub = onValue(arduinoRef, async (snapshot) => {
      const raw = snapshot.val();
      if (!raw) return;

      // 1. Transform and write to the dashboard's expected path
      const liveData = transformArduinoData(raw);
      if (liveData) {
        try {
          await set(ref(db, `assets/${assetId}/live`), liveData);
        } catch (err) {
          console.error(`[ArduinoSync] Failed to write live data for ${assetId}:`, err);
        }
      }

      // 2. Write sensor history (throttled to every 30 seconds)
      const historyKey = `history_${assetId}`;
      const now = Date.now();
      const lastHistory = lastAlertTimestamps[historyKey] || 0;
      if (now - lastHistory >= 30000) {
        lastAlertTimestamps[historyKey] = now;
        try {
          const historyRef = push(ref(db, `assets/${assetId}/sensorHistory`));
          await set(historyRef, {
            temperature: raw.temperature ?? null,
            humidity: raw.humidity ?? null,
            accel_x: raw.accelX ?? null,
            accel_y: raw.accelY ?? null,
            accel_z: raw.accelZ ?? null,
            timestamp: now,
          });
        } catch (err) {
          console.error(`[ArduinoSync] Failed to write sensor history for ${assetId}:`, err);
        }
      }

      // 3. Generate alerts (throttled to every 60 seconds per alert type)
      const newAlerts = generateAlerts(raw, assetId);
      for (const alert of newAlerts) {
        const alertKey = `${assetId}_${alert.type}`;
        const lastAlert = lastAlertTimestamps[alertKey] || 0;
        if (now - lastAlert >= 60000) {
          lastAlertTimestamps[alertKey] = now;
          try {
            const alertRef = push(ref(db, `assets/${assetId}/alerts`));
            await set(alertRef, alert);
          } catch (err) {
            console.error(`[ArduinoSync] Failed to write alert for ${assetId}:`, err);
          }
        }
      }
    }, (err) => {
      console.error(`[ArduinoSync] Listener error for ${arduinoPath}:`, err);
    });

    unsubscribes.push(unsub);
  });

  console.log(`[ArduinoSync] Started syncing ${ARDUINO_ASSET_MAP.length} device(s)`);

  return () => {
    unsubscribes.forEach((unsub) => unsub());
    console.log('[ArduinoSync] Stopped all sync listeners');
  };
}

/**
 * Get the list of known Arduino asset IDs.
 * Useful for auto-registering devices when user first logs in.
 */
export function getArduinoAssetIds() {
  return ARDUINO_ASSET_MAP.map((entry) => entry.assetId);
}

/**
 * Get the Arduino path for a given asset ID.
 */
export function getArduinoPath(assetId) {
  const entry = ARDUINO_ASSET_MAP.find((e) => e.assetId === assetId);
  return entry ? entry.arduinoPath : null;
}

export { ARDUINO_ASSET_MAP };
