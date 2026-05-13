import { useState, useEffect } from 'react';
import { ref, onValue, query, orderByChild, limitToLast, update } from 'firebase/database';
import { db } from '../firebase/config';

/**
 * Subscribe to alerts for a specific asset.
 * Returns the last `limit` alerts ordered by timestamp (newest first).
 * Provides a resolveAlert() function to mark an alert as resolved.
 */
export const useAssetAlerts = (assetId, limit = 50) => {
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!assetId) {
      setAlerts([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    const alertsRef = query(
      ref(db, `assets/${assetId}/alerts`),
      orderByChild('timestamp'),
      limitToLast(limit)
    );

    const unsubscribe = onValue(
      alertsRef,
      (snapshot) => {
        const val = snapshot.val();
        if (val) {
          const entries = Object.entries(val)
            .map(([key, data]) => ({ id: key, ...data }))
            .sort((a, b) => b.timestamp - a.timestamp); // newest first
          setAlerts(entries);
        } else {
          setAlerts([]);
        }
        setLoading(false);
      },
      (err) => {
        console.error('useAssetAlerts error:', err);
        setAlerts([]);
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, [assetId, limit]);

  const resolveAlert = async (alertId) => {
    if (!assetId || !alertId) return;
    
    try {
      await update(ref(db, `assets/${assetId}/alerts/${alertId}`), {
        resolved: true,
      });
    } catch (err) {
      console.error('Failed to resolve alert:', err);
    }
  };

  return { alerts, loading, resolveAlert };
};

