import { useState, useEffect } from 'react';
import { ref, onValue, query, orderByChild, limitToLast } from 'firebase/database';
import { db } from '../firebase/config';

/**
 * Subscribe to the sensor history for a specific asset.
 * Returns the last `limit` entries ordered by timestamp (ascending after sort).
 */
export const useAssetSensorHistory = (assetId, limit = 50) => {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!assetId) {
      setHistory([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    const historyRef = query(
      ref(db, `assets/${assetId}/sensorHistory`),
      orderByChild('timestamp'),
      limitToLast(limit)
    );

    const unsubscribe = onValue(
      historyRef,
      (snapshot) => {
        const val = snapshot.val();
        if (val) {
          const entries = Object.entries(val)
            .map(([key, data]) => ({ id: key, ...data }))
            .sort((a, b) => a.timestamp - b.timestamp);
          setHistory(entries);
        } else {
          setHistory([]);
        }
        setLoading(false);
      },
      (err) => {
        console.error('useAssetSensorHistory error:', err);
        setHistory([]);
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, [assetId, limit]);

  return { history, loading };
};

