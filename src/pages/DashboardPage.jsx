import React, { useState } from 'react';
import AppLayout from '../components/layout/AppLayout';
import { TempGauge, HumidityGauge, MotionCard, RFIDCard } from '../components/sensors/SensorCards';
import { Map, Activity, Loader2, Plus, Cpu, Thermometer, Droplets, ArrowLeft, MapPin, Wifi, WifiOff, AlertTriangle, ShieldCheck } from 'lucide-react';
import { useAssetData } from '../hooks/useAssetData';
import { useUserAssets } from '../hooks/useUserAssets';
import { useAssetAlerts } from '../hooks/useAssetAlerts';
import { useAssetSensorHistory } from '../hooks/useAssetSensorHistory';
import AddAssetModal from '../components/AddAssetModal';
import SensorChart from '../components/charts/SensorChart';
import AlertList from '../components/alerts/AlertList';
import AssetMap from '../components/charts/AssetMap';

// ── Asset Card for the Grid View ──
const AssetCard = ({ asset, onClick }) => {
  const temp = asset.live?.environment?.temperature;
  const humidity = asset.live?.environment?.humidity;
  const isOnline = asset.live && Object.keys(asset.live).length > 0;
  
  // Use alerts hook to get counts for this card
  const { alerts } = useAssetAlerts(asset.id, 20); // only need recent for counts
  const unresolvedAlerts = alerts.filter(a => !a.resolved);
  const criticalCount = unresolvedAlerts.filter(a => a.severity === 'critical').length;
  const warningCount = unresolvedAlerts.filter(a => a.severity === 'warning').length;

  return (
    <button
      onClick={onClick}
      className="group relative p-6 rounded-3xl bg-slate-900/40 backdrop-blur-md border border-white/10 shadow-lg hover:bg-slate-800/40 hover:border-white/20 hover:shadow-[0_0_30px_rgba(59,130,246,0.1)] transition-all text-left w-full"
    >
      {/* Top right badges */}
      <div className="absolute top-5 right-5 flex items-center gap-2">
        {unresolvedAlerts.length > 0 && (
          <div className="flex items-center gap-1.5 px-2 py-1 rounded-full text-xs font-bold bg-amber-500/10 text-amber-400 border border-amber-500/20">
            <AlertTriangle className="w-3 h-3" />
            {unresolvedAlerts.length} Alerts
          </div>
        )}
        <div className={`flex items-center gap-1.5 px-2 py-1 rounded-full text-xs font-medium ${
          isOnline ? 'bg-green-500/10 text-green-400 border border-green-500/20' : 'bg-white/5 text-white/40 border border-white/10'
        }`}>
          {isOnline ? <Wifi className="w-3 h-3" /> : <WifiOff className="w-3 h-3" />}
        </div>
      </div>

      {/* Device Icon + Name */}
      <div className="flex items-start gap-4 mb-6">
        <div className={`p-3 rounded-2xl border transition-colors ${
          criticalCount > 0 ? 'bg-red-500/10 border-red-500/30 text-red-400 group-hover:bg-red-500/20' :
          'bg-blue-500/10 border-blue-500/20 text-blue-400 group-hover:bg-blue-500/20'
        }`}>
          <Cpu className="w-7 h-7" />
        </div>
        <div className="min-w-0 flex-1 pr-32">
          <h3 className="text-lg font-semibold text-white truncate">{asset.meta?.name || asset.id}</h3>
          <div className="flex items-center gap-1.5 text-sm text-white/40 mt-0.5">
            <span>{asset.meta?.type || 'ESP32'}</span>
            {asset.meta?.location && (
              <>
                <span>·</span>
                <MapPin className="w-3 h-3" />
                <span className="truncate">{asset.meta.location}</span>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Mini Stats */}
      <div className="grid grid-cols-2 gap-3">
        <div className="p-3 bg-[#060e20]/60 rounded-xl border border-white/5">
          <div className="flex items-center gap-1.5 text-xs text-white/40 mb-1">
            <Thermometer className="w-3 h-3" /> Temperature
          </div>
          <span className="text-lg font-semibold text-white/90">
            {temp !== undefined ? `${temp}°C` : '—'}
          </span>
        </div>
        <div className="p-3 bg-[#060e20]/60 rounded-xl border border-white/5">
          <div className="flex items-center gap-1.5 text-xs text-white/40 mb-1">
            <Droplets className="w-3 h-3" /> Humidity
          </div>
          <span className="text-lg font-semibold text-white/90">
            {humidity !== undefined ? `${humidity}%` : '—'}
          </span>
        </div>
      </div>

      {/* Hover indicator */}
      <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-blue-500 to-indigo-500 rounded-b-3xl opacity-0 group-hover:opacity-100 transition-opacity"></div>
    </button>
  );
};

// ── Detail View (existing sensor layout) ──
const AssetDetailView = ({ assetId, onBack }) => {
  const { live, meta, loading, error } = useAssetData(assetId);
  const { history, loading: historyLoading } = useAssetSensorHistory(assetId, 48); // last 24 hrs
  const { alerts, loading: alertsLoading, resolveAlert } = useAssetAlerts(assetId, 10); // last 10 alerts

  const temp = live?.environment?.temperature ?? '—';
  const humidity = live?.environment?.humidity ?? '—';
  const motionStatus = live?.motion?.fall_detected ? 'Fall Detected' : 'Normal';
  const rfidTag = live?.rfid?.last_tag ?? 'N/A';
  const rfidAuth = live?.rfid?.authorized ?? true;

  const demoGps = { lat: 34.0522, lng: -118.2437 }; // Demo location (Los Angeles)
  const isDemoGps = !live?.gps;
  const displayGps = live?.gps || demoGps;

  return (
    <>
      <div className="mb-8 flex flex-col sm:flex-row sm:justify-between sm:items-end gap-4">
        <div className="flex items-center gap-4">
          <button
            onClick={onBack}
            className="p-2 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl transition-colors"
          >
            <ArrowLeft className="w-5 h-5 text-white/70" />
          </button>
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-white/90">{meta?.name || assetId}</h2>
            <p className="text-sm text-white/50 mt-0.5">{meta?.type || 'ESP32'} · {meta?.location || 'Unknown location'}</p>
          </div>
        </div>
        {(loading || historyLoading || alertsLoading) && (
          <div className="flex items-center gap-2 text-blue-400">
            <Loader2 className="w-4 h-4 animate-spin" />
            <span className="text-sm">Syncing...</span>
          </div>
        )}
      </div>

      {error && (
        <div className="mb-6 p-4 bg-red-500/10 border border-red-500/30 rounded-xl text-red-400 text-sm">
          Error loading asset data: {error}
        </div>
      )}

      {/* Sensor Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
        <TempGauge temp={temp} />
        <HumidityGauge humidity={humidity} />
        <MotionCard status={motionStatus} />
        <RFIDCard lastTag={rfidTag} authorized={rfidAuth} />
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Chart & GPS */}
        <div className="lg:col-span-2 flex flex-col gap-6">
          <div className="p-6 rounded-2xl bg-slate-900/40 backdrop-blur-md border border-white/10 shadow-lg">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-medium text-white/70 uppercase tracking-wider flex items-center gap-2">
                <Activity className="w-4 h-4 text-blue-400" />
                Environmental History (24h)
              </h3>
            </div>
            <SensorChart history={history} loading={historyLoading} />
          </div>

          <div className="relative overflow-hidden p-0 rounded-2xl bg-slate-900/40 backdrop-blur-md border border-white/10 shadow-lg min-h-[300px] group">
            <div className="absolute inset-0">
              <AssetMap 
                lat={displayGps.lat} 
                lng={displayGps.lng} 
                assetName={meta?.name || assetId} 
              />
            </div>

            {/* Info Overlay */}
            <div className="absolute bottom-0 left-0 right-0 p-6 flex items-end justify-between z-[20] pointer-events-none">
              <div className="flex flex-col gap-1">
                <h3 className="text-sm font-semibold text-white/90 uppercase tracking-widest flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-blue-400" />
                  Live Geolocation
                </h3>
                <div className="flex items-center gap-3 mt-1">
                  <div className="px-2 py-1 bg-black/40 backdrop-blur-md border border-white/10 rounded-lg">
                    <span className="text-xs font-mono text-blue-400">LAT: </span>
                    <span className="text-xs font-mono text-white/80">{displayGps.lat.toFixed(6)}</span>
                  </div>
                  <div className="px-2 py-1 bg-black/40 backdrop-blur-md border border-white/10 rounded-lg">
                    <span className="text-xs font-mono text-blue-400">LNG: </span>
                    <span className="text-xs font-mono text-white/80">{displayGps.lng.toFixed(6)}</span>
                  </div>
                  {isDemoGps && (
                    <div className="px-2 py-1 bg-amber-500/10 border border-amber-500/30 rounded-lg flex items-center gap-1">
                      <AlertTriangle className="w-3 h-3 text-amber-400" />
                      <span className="text-xs font-bold text-amber-400">DEMO DATA</span>
                    </div>
                  )}
                </div>
              </div>
              
              <button 
                onClick={() => window.open(`https://www.google.com/maps?q=${displayGps.lat},${displayGps.lng}`, '_blank')}
                className="px-4 py-2 bg-blue-600/20 hover:bg-blue-600/40 border border-blue-500/30 text-blue-400 rounded-xl text-xs font-bold transition-all backdrop-blur-md pointer-events-auto"
              >
                OPEN MAPS
              </button>
            </div>

            {/* Corner Accents */}
            <div className="absolute top-4 left-4 w-6 h-6 border-t-2 border-l-2 border-blue-500/30 z-[20] pointer-events-none"></div>
            <div className="absolute bottom-4 right-4 w-6 h-6 border-b-2 border-r-2 border-blue-500/30 z-[20] pointer-events-none"></div>
          </div>

        </div>

        {/* Right Panel: Alerts */}
        <div className="flex flex-col gap-6">
          <div className="p-6 rounded-2xl bg-slate-900/40 backdrop-blur-md border border-white/10 shadow-lg flex-1">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-sm font-medium text-white/70 uppercase tracking-wider">Recent Alerts</h3>
              <span className="px-2 py-0.5 rounded-full bg-white/5 text-white/50 text-xs">{alerts.length}</span>
            </div>
            <AlertList 
              alerts={alerts} 
              loading={alertsLoading} 
              onResolve={resolveAlert} 
              compact={true} 
              maxItems={8}
            />
          </div>
        </div>
      </div>
    </>
  );
};

// ── Main Dashboard Page ──
const DashboardPage = () => {
  const { assets, loading, addAsset, removeAsset } = useUserAssets();
  const [selectedAssetId, setSelectedAssetId] = useState(null);
  const [showAddModal, setShowAddModal] = useState(false);

  const onlineAssets = assets.filter(a => a.live && Object.keys(a.live).length > 0).length;

  return (
    <AppLayout
      assets={assets}
      selectedAssetId={selectedAssetId}
      onSelectAsset={setSelectedAssetId}
      onAddAssetClick={() => setShowAddModal(true)}
      onRemoveAsset={removeAsset}
    >
      {selectedAssetId ? (
        // ── Detail View ──
        <AssetDetailView assetId={selectedAssetId} onBack={() => setSelectedAssetId(null)} />
      ) : (
        // ── Grid View ──
        <>
          <div className="mb-8 flex flex-col sm:flex-row sm:justify-between sm:items-end gap-4">
            <div>
              <h2 className="text-2xl font-bold tracking-tight text-white/90">Asset Overview</h2>
              <div className="flex items-center gap-3 mt-2 text-sm text-white/50">
                <span className="flex items-center gap-1.5"><Cpu className="w-4 h-4 text-white/30" /> {assets.length} Total</span>
                <span>·</span>
                <span className="flex items-center gap-1.5"><Wifi className="w-4 h-4 text-green-400" /> {onlineAssets} Online</span>
              </div>
            </div>
            <button
              onClick={() => setShowAddModal(true)}
              className="flex items-center justify-center gap-2 px-5 py-2.5 bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-500 hover:to-blue-400 text-white rounded-xl font-medium shadow-[0_0_20px_rgba(59,130,246,0.3)] transition-all"
            >
              <Plus className="w-4 h-4" /> Add Asset
            </button>
          </div>

          {loading ? (
            <div className="flex items-center justify-center py-24">
              <Loader2 className="w-8 h-8 text-blue-400 animate-spin" />
            </div>
          ) : assets.length === 0 ? (
            // ── Empty State ──
            <div className="flex flex-col items-center justify-center py-24 text-center">
              <div className="p-6 bg-white/5 rounded-full border border-white/10 mb-6">
                <Cpu className="w-12 h-12 text-white/20" />
              </div>
              <h3 className="text-xl font-semibold text-white/80 mb-2">No Assets Yet</h3>
              <p className="text-sm text-white/40 max-w-md mb-8">
                Add your first ESP32 device to start monitoring temperature, humidity, GPS, and security alerts in real-time.
              </p>
              <button
                onClick={() => setShowAddModal(true)}
                className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-500 hover:to-blue-400 text-white rounded-xl font-medium shadow-[0_0_20px_rgba(59,130,246,0.3)] transition-all"
              >
                <Plus className="w-5 h-5" /> Add Your First Asset
              </button>
            </div>
          ) : (
            // ── Asset Grid ──
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
              {assets.map((asset) => (
                <AssetCard
                  key={asset.id}
                  asset={asset}
                  onClick={() => setSelectedAssetId(asset.id)}
                />
              ))}

              {/* Add Asset Placeholder Card */}
              <button
                onClick={() => setShowAddModal(true)}
                className="p-6 rounded-3xl border-2 border-dashed border-white/10 hover:border-blue-500/30 hover:bg-blue-500/5 flex flex-col items-center justify-center gap-3 min-h-[200px] transition-all group"
              >
                <div className="p-3 bg-white/5 rounded-full group-hover:bg-blue-500/10 transition-colors">
                  <Plus className="w-6 h-6 text-white/30 group-hover:text-blue-400 transition-colors" />
                </div>
                <span className="text-sm text-white/40 group-hover:text-blue-400 transition-colors">Add another device</span>
              </button>
            </div>
          )}
        </>
      )}

      <AddAssetModal
        isOpen={showAddModal}
        onClose={() => setShowAddModal(false)}
        onAdd={addAsset}
      />
    </AppLayout>
  );
};

export default DashboardPage;

