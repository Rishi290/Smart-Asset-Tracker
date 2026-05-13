import { ref, set } from 'firebase/database';
import { db } from '../firebase/config';
import { ASSET_ID, liveData, metaData, generateSensorHistory, generateAlerts } from './seedData';

/**
 * Seeds Firebase RTDB with realistic demo data for a single asset.
 * Must be called with a valid user UID (from Firebase Auth).
 */
export const seedDemoAsset = async (userUid) => {
  if (!userUid) throw new Error('User UID required');

  const assetId = ASSET_ID;

  // 1. Link asset to user
  await set(ref(db, `users/${userUid}/assets/${assetId}`), true);

  // 2. Write asset metadata (with real owner UID)
  const meta = { ...metaData, owner: userUid };
  await set(ref(db, `assets/${assetId}/meta`), meta);

  // 3. Write live sensor data
  await set(ref(db, `assets/${assetId}/live`), liveData);

  // 4. Write 24h sensor history
  const history = generateSensorHistory();
  await set(ref(db, `assets/${assetId}/sensorHistory`), history);

  // 5. Write alerts
  const alerts = generateAlerts();
  await set(ref(db, `assets/${assetId}/alerts`), alerts);

  console.log(`✅ Demo asset "${assetId}" seeded successfully for user ${userUid}`);
  return assetId;
};
