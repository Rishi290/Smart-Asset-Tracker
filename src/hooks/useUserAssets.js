import { useState, useEffect } from 'react';
import { ref, onValue, set, remove, get } from 'firebase/database';
import { db } from '../firebase/config';
import { useAuth } from '../firebase/auth';

export const useUserAssets = () => {
  const { currentUser } = useAuth();
  const [assets, setAssets] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!currentUser) {
      setAssets([]);
      setLoading(false);
      return;
    }

    const userAssetsRef = ref(db, `users/${currentUser.uid}/assets`);

    const unsubscribe = onValue(userAssetsRef, async (snapshot) => {
      const val = snapshot.val();
      if (!val) {
        setAssets([]);
        setLoading(false);
        return;
      }

      // val is { assetId1: true, assetId2: true, ... }
      const assetIds = Object.keys(val);

      // Fetch meta for each asset
      const assetPromises = assetIds.map(async (id) => {
        const metaSnap = await get(ref(db, `assets/${id}/meta`));
        const liveSnap = await get(ref(db, `assets/${id}/live`));
        return {
          id,
          meta: metaSnap.val() || { name: id },
          live: liveSnap.val() || {},
        };
      });

      const resolved = await Promise.all(assetPromises);
      setAssets(resolved);
      setLoading(false);
    }, () => {
      setLoading(false);
    });

    return () => unsubscribe();
  }, [currentUser]);

  const addAsset = async (assetId, meta) => {
    if (!currentUser) return;
    // Link asset to user
    await set(ref(db, `users/${currentUser.uid}/assets/${assetId}`), true);
    // Write asset meta
    await set(ref(db, `assets/${assetId}/meta`), {
      name: meta.name || assetId,
      type: meta.type || 'ESP32',
      location: meta.location || 'Unknown',
      addedAt: Date.now(),
      owner: currentUser.uid,
    });
  };

  const removeAsset = async (assetId) => {
    if (!currentUser) return;
    await remove(ref(db, `users/${currentUser.uid}/assets/${assetId}`));
  };

  return { assets, loading, addAsset, removeAsset };
};
