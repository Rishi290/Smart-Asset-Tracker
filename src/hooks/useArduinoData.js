import { useState, useEffect } from 'react';
import { ref, onValue } from 'firebase/database';
import { db } from '../firebase/config';

/**
 * Subscribe directly to the raw Arduino/ESP8266 data
 * at the HealthcareAssets path in Firebase RTDB.
 * 
 * This provides real-time data exactly as the Arduino writes it,
 * without needing the sync service to process it first.
 * 
 * @param {string} arduinoPath - e.g. "HealthcareAssets/Hospital_Asset_01"
 */
export const useArduinoData = (arduinoPath) => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!arduinoPath) {
      setData(null);
      setLoading(false);
      return;
    }

    setLoading(true);
    const dataRef = ref(db, arduinoPath);

    const unsubscribe = onValue(
      dataRef,
      (snapshot) => {
        const val = snapshot.val();
        if (val) {
          setData({
            temperature: val.temperature ?? null,
            humidity: val.humidity ?? null,
            accelX: val.accelX ?? null,
            accelY: val.accelY ?? null,
            accelZ: val.accelZ ?? null,
            latitude: val.latitude ?? null,
            longitude: val.longitude ?? null,
            distance: val.distance ?? null,
            motionStatus: val.motionStatus ?? 'UNKNOWN',
            hallStatus: val.hallStatus ?? 'UNKNOWN',
            finalStatus: val.finalStatus ?? 'UNKNOWN',
          });
          setError(null);
        } else {
          setData(null);
          setError('No data at this path');
        }
        setLoading(false);
      },
      (err) => {
        console.error('[useArduinoData] Error:', err);
        setError(err.message);
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, [arduinoPath]);

  return { data, loading, error };
};
