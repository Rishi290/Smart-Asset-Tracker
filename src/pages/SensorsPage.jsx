import React, { useState } from 'react';
import AppLayout from '../components/layout/AppLayout';
import { useAssetData } from '../hooks/useAssetData';
import { useUserAssets } from '../hooks/useUserAssets';
import { useAssetSensorHistory } from '../hooks/useAssetSensorHistory';
import { Activity, Thermometer, Droplets, Cpu, Shield, Lock, Unlock, AlertTriangle, MapPin } from 'lucide-react';
import AssetSelector from '../components/layout/AssetSelector';
import SensorChart from '../components/charts/SensorChart';

const SensorsPage = () => {
  const { assets, loading: assetsLoading } = useUserAssets();
  const [selectedAssetId, setSelectedAssetId] = useState(null);

  // If there's no explicit selection, auto-select the first asset if available.
  const activeAssetId = selectedAssetId || (assets.length > 0 ? assets[0].id : null);

  const { live, loading: liveLoading } = useAssetData(activeAssetId);
  const { history, loading: historyLoading } = useAssetSensorHistory(activeAssetId, 48); // 24h

  const temp = live?.temperature ?? 0;
  const humidity = live?.humidity ?? 0;
  
  // MPU6050 data
  const accX = live?.accel_x ?? 0;
  const accY = live?.accel_y ?? 0;
  const accZ = live?.accel_z ?? 0;

  // Hall sensor & security status from Arduino
  const hallStatus = live?.hallStatus ?? 'UNKNOWN';
  const finalStatus = live?.finalStatus ?? 'UNKNOWN';
  const motionStatus = live?.movement ?? 'NORMAL';
  const distance = live?.distance ?? 0;

  // Determine status colours
  const getStatusColor = (status) => {
    switch (status) {
      case 'SAFE': return 'text-green-400 bg-green-500/10 border-green-500/20';
      case 'UNSAFE': return 'text-red-400 bg-red-500/10 border-red-500/20';
      case 'THEFT DETECTED': return 'text-red-400 bg-red-500/10 border-red-500/20';
      case 'FALL DETECTED': return 'text-amber-400 bg-amber-500/10 border-amber-500/20';
      case 'ASSET TOPPLED': return 'text-amber-400 bg-amber-500/10 border-amber-500/20';
      default: return 'text-white/60 bg-white/5 border-white/10';
    }
  };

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
          {/* Overall Status Banner */}
          <div className={`p-5 rounded-3xl backdrop-blur-md border shadow-lg flex items-center justify-between ${getStatusColor(finalStatus)}`}>
            <div className="flex items-center gap-3">
              <Shield className="w-6 h-6" />
              <div>
                <h3 className="text-lg font-bold">System Status</h3>
                <p className="text-sm opacity-80">Overall asset health assessment from ESP8266</p>
              </div>
            </div>
            <span className="text-xl font-bold tracking-wider">{finalStatus}</span>
          </div>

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
                  <span className="block text-2xl font-mono text-white/90">{liveLoading ? '...' : (accX ?? 0).toFixed(2)}</span>
                  <span className="text-xs text-white/40 uppercase tracking-widest mt-1 block">Acc X (g)</span>
                </div>
                <div className="text-center p-4 bg-white/5 rounded-2xl w-full">
                  <span className="block text-2xl font-mono text-white/90">{liveLoading ? '...' : (accY ?? 0).toFixed(2)}</span>
                  <span className="text-xs text-white/40 uppercase tracking-widest mt-1 block">Acc Y (g)</span>
                </div>
                <div className="text-center p-4 bg-white/5 rounded-2xl w-full">
                  <span className="block text-2xl font-mono text-white/90">{liveLoading ? '...' : (accZ ?? 0).toFixed(2)}</span>
                  <span className="text-xs text-white/40 uppercase tracking-widest mt-1 block">Acc Z (g)</span>
                </div>
              </div>
              {/* Motion Status */}
              <div className="mt-2 text-center">
                <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider ${
                  motionStatus === 'NORMAL' ? 'bg-green-500/10 text-green-400 border border-green-500/20' :
                  motionStatus === 'FALL DETECTED' ? 'bg-red-500/10 text-red-400 border border-red-500/20' :
                  motionStatus === 'TOPPLED' ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20' :
                  'bg-white/5 text-white/50 border border-white/10'
                }`}>
                  <Activity className="w-3 h-3" />
                  {motionStatus}
                </span>
              </div>
            </div>
          </div>

          {/* Security Row: Hall Sensor + Distance */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Hall Sensor Card */}
            <div className="p-6 rounded-3xl bg-slate-900/40 backdrop-blur-md border border-white/10 shadow-lg">
              <h3 className="text-lg font-medium text-white/80 mb-4 flex items-center gap-2">
                {hallStatus === 'CLOSED' ? (
                  <Lock className="w-5 h-5 text-green-400" />
                ) : (
                  <Unlock className="w-5 h-5 text-red-400" />
                )}
                Hall Sensor
              </h3>
              <div className="flex items-center justify-center py-6">
                <div className={`flex flex-col items-center gap-3 p-6 rounded-2xl border ${
                  hallStatus === 'CLOSED' 
                    ? 'bg-green-500/5 border-green-500/20' 
                    : 'bg-red-500/5 border-red-500/20'
                }`}>
                  {hallStatus === 'CLOSED' ? (
                    <Lock className="w-10 h-10 text-green-400" />
                  ) : (
                    <Unlock className="w-10 h-10 text-red-400 animate-pulse" />
                  )}
                  <span className={`text-xl font-bold ${
                    hallStatus === 'CLOSED' ? 'text-green-400' : 'text-red-400'
                  }`}>
                    {liveLoading ? '...' : hallStatus}
                  </span>
                  <span className="text-xs text-white/40">
                    {hallStatus === 'CLOSED' ? 'Asset is secure' : 'Possible tampering detected!'}
                  </span>
                </div>
              </div>
            </div>

            {/* Distance from Safe Zone */}
            <div className="p-6 rounded-3xl bg-slate-900/40 backdrop-blur-md border border-white/10 shadow-lg">
              <h3 className="text-lg font-medium text-white/80 mb-4 flex items-center gap-2">
                <MapPin className="w-5 h-5 text-blue-400" />
                Safe Zone Distance
              </h3>
              <div className="flex flex-col items-center justify-center py-6">
                <span className={`text-4xl font-bold font-mono ${
                  distance > 100 ? 'text-red-400' : 'text-green-400'
                }`}>
                  {liveLoading ? '...' : (distance ?? 0).toFixed(1)}
                </span>
                <span className="text-sm text-white/40 mt-2">meters from safe location</span>
                <div className="w-full mt-4 bg-[#060e20] rounded-full h-2 border border-white/5">
                  <div className={`h-full rounded-full transition-all duration-500 ${
                    distance > 100 ? 'bg-red-400' : 'bg-green-400'
                  }`} style={{ width: `${Math.min(100, (distance / 200) * 100)}%` }}></div>
                </div>
                <div className="flex justify-between w-full mt-1 text-xs text-white/30">
                  <span>0m</span>
                  <span className="text-amber-400/50">100m limit</span>
                  <span>200m</span>
                </div>
              </div>
            </div>

            {/* Theft Detection Status */}
            <div className="p-6 rounded-3xl bg-slate-900/40 backdrop-blur-md border border-white/10 shadow-lg">
              <h3 className="text-lg font-medium text-white/80 mb-4 flex items-center gap-2">
                <AlertTriangle className="w-5 h-5 text-amber-400" />
                Security Status
              </h3>
              <div className="flex items-center justify-center py-6">
                <div className={`flex flex-col items-center gap-3 p-6 rounded-2xl border w-full ${getStatusColor(finalStatus)}`}>
                  <Shield className={`w-12 h-12 ${
                    finalStatus === 'SAFE' ? '' : 'animate-pulse'
                  }`} />
                  <span className="text-xl font-bold">{liveLoading ? '...' : finalStatus}</span>
                  <span className="text-xs opacity-70 text-center">
                    {finalStatus === 'SAFE' ? 'All systems operational' :
                     finalStatus === 'THEFT DETECTED' ? 'Asset has left safe zone!' :
                     finalStatus === 'UNSAFE' ? 'Hall sensor breach detected' :
                     finalStatus === 'FALL DETECTED' ? 'Asset fall detected' :
                     finalStatus === 'ASSET TOPPLED' ? 'Asset has been toppled' :
                     'Status unknown'}
                  </span>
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
