import { useState, useEffect } from 'react';
import { ref, onValue, query, orderByChild, limitToLast, update } from 'firebase/database';
import { db } from '../firebase/config';

/**
 * Subscribe to alerts for multiple assets and aggregate them.
 * Returns a combined list ordered by timestamp (newest first).
 */
export const useAggregateAlerts = (assetIds = [], limitPerAsset = 20) => {
  const [allAlerts, setAllAlerts] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!assetIds || assetIds.length === 0) {
      setAllAlerts({});
      setLoading(false);
      return;
    }

    setLoading(true);
    const unsubscribes = [];

    // Subscribe to assets from Firebase
    assetIds.forEach((assetId) => {
      const alertsRef = query(
        ref(db, `assets/${assetId}/alerts`),
        orderByChild('timestamp'),
        limitToLast(limitPerAsset)
      );

      const unsub = onValue(
        alertsRef,
        (snapshot) => {
          const val = snapshot.val();
          setAllAlerts((prev) => {
            const next = { ...prev };
            if (val) {
              next[assetId] = Object.entries(val).map(([key, data]) => ({
                id: key,
                assetId,
                ...data,
              }));
            } else {
              delete next[assetId];
            }
            return next;
          });
          setLoading(false);
        },
        (err) => {
          console.error(`useAggregateAlerts error for ${assetId}:`, err);
        }
      );

      unsubscribes.push({ unsub, ref: alertsRef });
    });

    return () => {
      unsubscribes.forEach(({ unsub }) => unsub());
    };
  }, [JSON.stringify(assetIds), limitPerAsset]);

  const alerts = Object.values(allAlerts)
    .flat()
    .sort((a, b) => b.timestamp - a.timestamp);

  const resolveAlert = async (assetId, alertId) => {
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
