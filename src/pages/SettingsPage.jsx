import React, { useState } from 'react';
import AppLayout from '../components/layout/AppLayout';
import { Settings2, Save, Wifi, Database, Terminal, RefreshCw, CheckCircle2, AlertCircle } from 'lucide-react';
import { useUserAssets } from '../hooks/useUserAssets';
import { seedDemoData } from '../utils/seedDemoData';

const SettingsPage = () => {
  const { assets, loading, addAsset, removeAsset } = useUserAssets();
  const [selectedAssetId, setSelectedAssetId] = useState(null);
  const [seeding, setSeeding] = useState(false);
  const [seedResult, setSeedResult] = useState(null);

  const handleSeedData = async () => {
    if (!selectedAssetId) return;
    setSeeding(true);
    setSeedResult(null);
    try {
      const result = await seedDemoData(selectedAssetId);
      setSeedResult({ success: true, ...result });
      setTimeout(() => setSeedResult(null), 5000);
    } catch (err) {
      setSeedResult({ success: false, message: err.message });
    } finally {
      setSeeding(false);
    }
  };

  const selectedAsset = assets.find(a => a.id === selectedAssetId);

  return (
    <AppLayout
      assets={assets}
      selectedAssetId={selectedAssetId}
      onSelectAsset={setSelectedAssetId}
      onAddAssetClick={() => {}} // Could trigger modal if needed
      onRemoveAsset={removeAsset}
    >
      <div className="mb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-white/90">System Settings</h2>
          <p className="text-sm text-white/50 mt-1">Configure asset tracking parameters</p>
        </div>
        <button className="flex items-center justify-center gap-2 px-6 py-2.5 bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-500 hover:to-blue-400 text-white rounded-xl font-medium shadow-[0_0_20px_rgba(59,130,246,0.3)] transition-all">
          <Save className="w-4 h-4" /> Save Changes
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Device Config */}
        <div className="p-8 rounded-3xl bg-slate-900/40 backdrop-blur-md border border-white/10 shadow-lg">
          <div className="flex items-center gap-3 mb-6 pb-4 border-b border-white/10">
            <Wifi className="w-5 h-5 text-blue-400" />
            <h3 className="text-lg font-medium text-white/90">Device Configuration</h3>
          </div>
          
          <div className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-white/70 mb-2">Selected Asset</label>
              <div className="p-4 bg-[#060e20] border border-white/10 rounded-xl text-white/90">
                {selectedAsset ? (
                  <div className="flex items-center justify-between">
                    <span>{selectedAsset.meta?.name || selectedAsset.id}</span>
                    <span className="text-xs text-white/40">{selectedAsset.id}</span>
                  </div>
                ) : (
                  <span className="text-white/30 italic">Select an asset from the dropdown to configure</span>
                )}
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-white/70 mb-2">Update Interval (seconds)</label>
              <select className="w-full bg-[#060e20] border border-white/10 rounded-xl py-3 px-4 text-white focus:outline-none focus:ring-2 focus:ring-blue-500/50">
                <option value="5">5 seconds (High power)</option>
                <option value="15" defaultValue>15 seconds (Balanced)</option>
                <option value="60">60 seconds (Power saving)</option>
              </select>
            </div>
          </div>
        </div>

        {/* Developer Tools */}
        <div className="p-8 rounded-3xl bg-slate-900/40 backdrop-blur-md border border-white/10 shadow-lg">
          <div className="flex items-center gap-3 mb-6 pb-4 border-b border-white/10">
            <Terminal className="w-5 h-5 text-amber-400" />
            <h3 className="text-lg font-medium text-white/90">Developer Tools</h3>
          </div>
          
          <div className="space-y-6">
            <div>
              <h4 className="text-sm font-medium text-white/70 mb-2">Demo Data Generation</h4>
              <p className="text-xs text-white/40 mb-4">
                Populate the selected asset with 24 hours of simulated sensor history and sample security alerts.
              </p>
              
              <button 
                onClick={handleSeedData}
                disabled={!selectedAssetId || seeding}
                className={`w-full flex items-center justify-center gap-2 px-6 py-3 rounded-xl font-medium transition-all ${
                  !selectedAssetId || seeding 
                    ? 'bg-white/5 text-white/20 cursor-not-allowed' 
                    : 'bg-amber-500/10 hover:bg-amber-500/20 text-amber-400 border border-amber-500/20'
                }`}
              >
                {seeding ? (
                  <RefreshCw className="w-4 h-4 animate-spin" />
                ) : (
                  <Database className="w-4 h-4" />
                )}
                {seeding ? 'Generating Data...' : 'Seed Demo Data'}
              </button>

              {seedResult && (
                <div className={`mt-4 p-4 rounded-xl border flex items-start gap-3 ${
                  seedResult.success 
                    ? 'bg-green-500/10 border-green-500/20 text-green-400' 
                    : 'bg-red-500/10 border-red-500/20 text-red-400'
                }`}>
                  {seedResult.success ? (
                    <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5" />
                  ) : (
                    <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
                  )}
                  <div>
                    <p className="text-sm font-medium">{seedResult.success ? 'Success!' : 'Failed'}</p>
                    <p className="text-xs opacity-80 mt-1">
                      {seedResult.success 
                        ? `Added ${seedResult.sensorEntries} sensor entries and ${seedResult.alertEntries} alerts.`
                        : seedResult.message}
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Alert Thresholds */}
        <div className="p-8 rounded-3xl bg-slate-900/40 backdrop-blur-md border border-white/10 shadow-lg">
          <div className="flex items-center gap-3 mb-6 pb-4 border-b border-white/10">
            <Settings2 className="w-5 h-5 text-blue-400" />
            <h3 className="text-lg font-medium text-white/90">Alert Thresholds</h3>
          </div>
          
          <div className="space-y-6">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-white/70 mb-2">Max Temp (°C)</label>
                <input type="number" defaultValue="45" className="w-full bg-[#060e20] border border-white/10 rounded-xl py-3 px-4 text-white focus:outline-none focus:ring-2 focus:ring-blue-500/50" />
              </div>
              <div>
                <label className="block text-sm font-medium text-white/70 mb-2">Min Temp (°C)</label>
                <input type="number" defaultValue="-10" className="w-full bg-[#060e20] border border-white/10 rounded-xl py-3 px-4 text-white focus:outline-none focus:ring-2 focus:ring-blue-500/50" />
              </div>
            </div>
            
            <div className="flex items-center justify-between p-4 bg-[#060e20] border border-white/10 rounded-xl">
              <div>
                <h4 className="font-medium text-white/90">Geofence Alerts</h4>
                <p className="text-xs text-white/50 mt-1">Notify when asset leaves designated area</p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input type="checkbox" value="" className="sr-only peer" defaultChecked />
                <div className="w-11 h-6 bg-white/10 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-500"></div>
              </label>
            </div>
          </div>
        </div>
      </div>
    </AppLayout>
  );
};

export default SettingsPage;

