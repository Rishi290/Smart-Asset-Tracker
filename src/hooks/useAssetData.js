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
        setData({
          meta: val.meta || {},
          live: val.live || {},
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
