import React, { useState, useMemo } from 'react';
import AppLayout from '../components/layout/AppLayout';
import { useUserAssets } from '../hooks/useUserAssets';
import { useAssetAlerts } from '../hooks/useAssetAlerts';
import { useAggregateAlerts } from '../hooks/useAggregateAlerts';
import AssetSelector from '../components/layout/AssetSelector';
import AlertList from '../components/alerts/AlertList';
import { Filter, Download, BellOff } from 'lucide-react';

const AlertsPage = () => {
  const { assets } = useUserAssets();
  const [selectedAssetId, setSelectedAssetId] = useState(null);

  // Get asset IDs for aggregate view
  const assetIds = useMemo(() => assets.map(a => a.id), [assets]);

  // Hooks for both single and aggregate views
  const singleAssetRes = useAssetAlerts(selectedAssetId, 50);
  const aggregateAssetRes = useAggregateAlerts(assetIds, 20);

  // Decide which data to use
  const { alerts, loading, resolveAlert } = selectedAssetId ? singleAssetRes : aggregateAssetRes;

  // Calculate summary stats
  const stats = useMemo(() => {
    let critical = 0, warning = 0, info = 0;
    alerts.forEach(a => {
      if (!a.resolved) {
        if (a.severity === 'critical') critical++;
        else if (a.severity === 'warning') warning++;
        else info++;
      }
    });
    return { critical, warning, info };
  }, [alerts]);

  const handleResolve = (alertId) => {
    if (selectedAssetId) {
      resolveAlert(alertId);
    } else {
      // Find the assetId for this alert in the aggregate list
      const alert = alerts.find(a => a.id === alertId);
      if (alert && alert.assetId) {
        resolveAlert(alert.assetId, alertId);
      }
    }
  };

  return (
    <AppLayout
      assets={assets}
      selectedAssetId={selectedAssetId}
      onSelectAsset={setSelectedAssetId}
      onAddAssetClick={() => {}} 
      onRemoveAsset={() => {}}
    >
      <div className="mb-8 flex flex-col sm:flex-row justify-between sm:items-end gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-white/90">System Alerts</h2>
          <p className="text-sm text-white/50 mt-1">
            {selectedAssetId ? `Reviewing alerts for ${assets.find(a => a.id === selectedAssetId)?.meta?.name || selectedAssetId}` : 'Master feed for all connected assets'}
          </p>
        </div>
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
          <div className="flex items-center gap-2">
            <button className="p-2 bg-white/5 hover:bg-white/10 border border-white/10 rounded-lg text-white/70 transition-colors">
              <Filter className="w-5 h-5" />
            </button>
            <button className="flex items-center gap-2 px-4 py-2 bg-white/5 hover:bg-white/10 border border-white/10 rounded-lg text-white/90 font-medium transition-colors">
              <Download className="w-4 h-4" /> Export CSV
            </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="p-4 rounded-2xl bg-slate-900/40 backdrop-blur-md border border-white/10 border-l-4 border-l-red-500">
          <h4 className="text-sm text-white/50 mb-1">Critical Alerts</h4>
          <span className="text-2xl font-bold text-white">{stats.critical}</span>
        </div>
        <div className="p-4 rounded-2xl bg-slate-900/40 backdrop-blur-md border border-white/10 border-l-4 border-l-amber-500">
          <h4 className="text-sm text-white/50 mb-1">Warnings</h4>
          <span className="text-2xl font-bold text-white">{stats.warning}</span>
        </div>
        <div className="p-4 rounded-2xl bg-slate-900/40 backdrop-blur-md border border-white/10 border-l-4 border-l-blue-500">
          <h4 className="text-sm text-white/50 mb-1">Information</h4>
          <span className="text-2xl font-bold text-white">{stats.info}</span>
        </div>
        <div className="p-4 rounded-2xl bg-slate-900/40 backdrop-blur-md border border-white/10">
          <h4 className="text-sm text-white/50 mb-1">Total Historical</h4>
          <span className="text-2xl font-bold text-white/70">{alerts.length}</span>
        </div>
      </div>

      <div className="rounded-3xl bg-slate-900/40 backdrop-blur-md border border-white/10 shadow-lg overflow-hidden">
        <AlertList alerts={alerts} loading={loading} onResolve={handleResolve} />
      </div>
    </AppLayout>
  );
};

export default AlertsPage;

