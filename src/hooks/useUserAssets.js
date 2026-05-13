import { useState, useEffect } from 'react';
import { ref, onValue, set, remove, get } from 'firebase/database';
import { db } from '../firebase/config';
import { useAuth } from '../firebase/auth';

export const useUserAssets = () => {
  const { currentUser } = useAuth();
  const [assets, setAssets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [hiddenAssets, setHiddenAssets] = useState(new Set());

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
      
      // Filter out any Firebase assets that are hidden
      setAssets(resolved.filter(a => !hiddenAssets.has(a.id)));
      setLoading(false);
    }, () => {
      setLoading(false);
    });

    return () => unsubscribe();
  }, [currentUser, hiddenAssets]);

  const addAsset = async (assetId, meta) => {
    if (!currentUser) return;
    // Link asset to user
    await set(ref(db, `users/${currentUser.uid}/assets/${assetId}`), true);
    // Write asset meta (including route details)
    const metaPayload = {
      name: meta.name || assetId,
      type: meta.type || 'ESP32',
      location: meta.location || 'Unknown',
      addedAt: Date.now(),
      owner: currentUser.uid,
    };
    // Add source if provided
    if (meta.source) {
      metaPayload.source = {
        address: meta.source.address || '',
        lat: meta.source.lat || null,
        lng: meta.source.lng || null,
        name: meta.source.name || '',
      };
    }
    // Add destination if provided
    if (meta.destination) {
      metaPayload.destination = {
        address: meta.destination.address || '',
        lat: meta.destination.lat || null,
        lng: meta.destination.lng || null,
        name: meta.destination.name || '',
      };
    }
    await set(ref(db, `assets/${assetId}/meta`), metaPayload);
  };

  const removeAsset = async (assetId) => {
    if (!currentUser) return;
    
    // Hide from local state immediately for responsiveness
    setHiddenAssets(prev => {
      const next = new Set(prev);
      next.add(assetId);
      return next;
    });
    
    try {
      await remove(ref(db, `users/${currentUser.uid}/assets/${assetId}`));
    } catch (err) {
      console.error("Failed to remove asset:", err);
    }
  };

  const completeAsset = async (assetId) => {
    // For now, completing an asset just removes/archives it from the active list
    await removeAsset(assetId);
  };

  return { assets, loading, addAsset, removeAsset, completeAsset };
};

