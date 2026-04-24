import React, { useState } from 'react';
import AppLayout from '../components/layout/AppLayout';
import { useAssetData } from '../hooks/useAssetData';
import { useUserAssets } from '../hooks/useUserAssets';
import { useAssetSensorHistory } from '../hooks/useAssetSensorHistory';
import { Activity, Thermometer, Droplets, Cpu } from 'lucide-react';
import AssetSelector from '../components/layout/AssetSelector';
import SensorChart from '../components/charts/SensorChart';

const SensorsPage = () => {
  const { assets, loading: assetsLoading } = useUserAssets();
  const [selectedAssetId, setSelectedAssetId] = useState(null);

  // If there's no explicit selection, auto-select the first asset if available.
  const activeAssetId = selectedAssetId || (assets.length > 0 ? assets[0].id : null);

  const { live, loading: liveLoading } = useAssetData(activeAssetId);
  const { history, loading: historyLoading } = useAssetSensorHistory(activeAssetId, 48); // 24h

  const temp = live?.environment?.temperature ?? 0;
  const humidity = live?.environment?.humidity ?? 0;
  
  // MPU6050 data
  const accX = live?.motion?.accel_x ?? 0;
  const accY = live?.motion?.accel_y ?? 0;
  const accZ = live?.motion?.accel_z ?? 0;

  return (
    <AppLayout>
      <div className="mb-8 flex flex-col sm:flex-row justify-between sm:items-end gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-white/90">Sensor Telemetry</h2>
          <p className="text-sm text-white/50 mt-1">Deep dive into current telemetry and history</p>
        </div>
        
        {/* Asset Selector for the Page */}
        <div className="bg-slate-900/40 p-1.5 rounded-xl border border-white/10 backdrop-blur-md">
          <AssetSelector
            assets={assets}
            selectedAssetId={activeAssetId}
            onSelect={setSelectedAssetId}
            onAddClick={() => {}} // Might redirect to dashboard to add
            onRemove={() => {}}
          />
        </div>
      </div>

      {!activeAssetId ? (
        <div className="flex flex-col items-center justify-center py-24 text-center">
          <Cpu className="w-12 h-12 text-white/20 mb-4" />
          <h3 className="text-lg font-semibold text-white/80">No Asset Selected</h3>
          <p className="text-sm text-white/40 mt-1">Select an asset from the dropdown to view telemetry</p>
        </div>
      ) : (
        <div className="space-y-6">
          {/* History Chart */}
          <div className="p-6 rounded-3xl bg-slate-900/40 backdrop-blur-md border border-white/10 shadow-lg">
            <h3 className="text-lg font-medium text-white/80 mb-6 flex items-center gap-2">
              <Activity className="w-5 h-5 text-blue-400" />
              Environmental History
            </h3>
            <SensorChart history={history} loading={historyLoading} />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Environmental Module (Live) */}
            <div className="p-6 rounded-3xl bg-slate-900/40 backdrop-blur-md border border-white/10 shadow-lg">
              <h3 className="text-lg font-medium text-white/80 mb-6 flex items-center gap-2">
                <Thermometer className="w-5 h-5 text-blue-400" />
                Live Environment
              </h3>
              <div className="flex flex-col gap-6">
                <div>
                  <div className="flex justify-between text-sm text-white/60 mb-2">
                    <span>Temperature</span>
                    <span className="font-medium text-white">{liveLoading ? '...' : temp}°C</span>
                  </div>
                  <div className="w-full bg-[#060e20] rounded-full h-3 border border-white/5">
                    <div className="bg-gradient-to-r from-blue-500 to-red-500 h-full rounded-full transition-all duration-500" style={{ width: `${Math.min(100, Math.max(0, (temp/50)*100))}%` }}></div>
                  </div>
                </div>
                <div>
                  <div className="flex justify-between text-sm text-white/60 mb-2">
                    <span>Humidity</span>
                    <span className="font-medium text-white">{liveLoading ? '...' : humidity}%</span>
                  </div>
                  <div className="w-full bg-[#060e20] rounded-full h-3 border border-white/5">
                    <div className="bg-gradient-to-r from-blue-500 to-cyan-400 h-full rounded-full transition-all duration-500" style={{ width: `${Math.min(100, Math.max(0, humidity))}%` }}></div>
                  </div>
                </div>
              </div>
            </div>

            {/* Motion & Accelerometer Module (Live) */}
            <div className="p-6 rounded-3xl bg-slate-900/40 backdrop-blur-md border border-white/10 shadow-lg">
              <h3 className="text-lg font-medium text-white/80 mb-6 flex items-center gap-2">
                <Activity className="w-5 h-5 text-blue-400" />
                Live MPU6050 Motion Data
              </h3>
              <div className="flex flex-col sm:flex-row gap-6 items-center justify-center py-6">
                <div className="text-center p-4 bg-white/5 rounded-2xl w-full">
                  <span className="block text-2xl font-mono text-white/90">{liveLoading ? '...' : accX.toFixed(2)}</span>
                  <span className="text-xs text-white/40 uppercase tracking-widest mt-1 block">Acc X (g)</span>
                </div>
                <div className="text-center p-4 bg-white/5 rounded-2xl w-full">
                  <span className="block text-2xl font-mono text-white/90">{liveLoading ? '...' : accY.toFixed(2)}</span>
                  <span className="text-xs text-white/40 uppercase tracking-widest mt-1 block">Acc Y (g)</span>
                </div>
                <div className="text-center p-4 bg-white/5 rounded-2xl w-full">
                  <span className="block text-2xl font-mono text-white/90">{liveLoading ? '...' : accZ.toFixed(2)}</span>
                  <span className="text-xs text-white/40 uppercase tracking-widest mt-1 block">Acc Z (g)</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </AppLayout>
  );
};

export default SensorsPage;
