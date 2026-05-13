import { useState, useEffect } from 'react';
import { ref, onValue } from 'firebase/database';
import { db } from '../firebase/config';

export const useAssetData = (assetId) => {
  const [data, setData] = useState({
    meta: null,
    live: null,
    thresholds: null,
    loading: true,
    error: null
  });

  useEffect(() => {
    if (!assetId) {
      setData(prev => ({ ...prev, loading: false }));
      return;
    }

    const assetRef = ref(db, `assets/${assetId}`);
    
    const unsubscribe = onValue(assetRef, (snapshot) => {
      const val = snapshot.val();
      if (val) {
        const live = val.live || {};
        setData({
          meta: val.meta || {},
          live: {
            temperature: live.temperature ?? null,
            humidity: live.humidity ?? null,
            accel_x: live.accel_x ?? null,
            accel_y: live.accel_y ?? null,
            accel_z: live.accel_z ?? null,
            latitude: live.latitude ?? null,
            longitude: live.longitude ?? null,
            distance: live.distance ?? null,
            movement: live.movement ?? live.motionStatus ?? 'NORMAL',
            hallStatus: live.hallStatus ?? 'CLOSED',
            finalStatus: live.finalStatus ?? 'SAFE',
            lastUpdated: live.lastUpdated ?? null,
          },
          thresholds: val.thresholds || {},
          loading: false,
          error: null
        });
      } else {
        setData(prev => ({ ...prev, loading: false, error: 'Asset not found' }));
      }
    }, (err) => {
      setData(prev => ({ ...prev, loading: false, error: err.message }));
    });

    return () => unsubscribe();
  }, [assetId]);

  return data;
};
