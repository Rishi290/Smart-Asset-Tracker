import React, { useState, useRef, useEffect } from 'react';
import { ChevronDown, Plus, Trash2, Cpu } from 'lucide-react';

const AssetSelector = ({ assets, selectedAssetId, onSelect, onAddClick, onRemove }) => {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);

  // Close dropdown on outside click
  useEffect(() => {
    const handler = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const selectedAsset = assets.find(a => a.id === selectedAssetId);
  const label = selectedAsset ? selectedAsset.meta?.name || selectedAsset.id : 'All Assets';

  return (
    <div className="relative" ref={dropdownRef}>
      {/* Trigger Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 px-4 py-2 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl transition-all"
      >
        <div className={`w-2 h-2 rounded-full ${selectedAssetId ? 'bg-green-400 animate-pulse' : 'bg-blue-400'}`}></div>
        <span className="text-sm font-medium text-white/80 max-w-[160px] truncate">{label}</span>
        <ChevronDown className={`w-4 h-4 text-white/50 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      {/* Dropdown */}
      {isOpen && (
        <div className="absolute top-full right-0 mt-2 w-72 rounded-2xl bg-slate-900/95 backdrop-blur-xl border border-white/10 shadow-[0_16px_48px_rgba(0,0,0,0.5)] overflow-hidden z-50">
          {/* Header */}
          <div className="px-4 py-3 border-b border-white/5">
            <span className="text-xs font-semibold text-white/50 uppercase tracking-wider">Your Assets</span>
          </div>

          {/* Asset List */}
          <div className="max-h-64 overflow-y-auto py-1">
            {/* "All Assets" option */}
            <button
              onClick={() => { onSelect(null); setIsOpen(false); }}
              className={`w-full flex items-center gap-3 px-4 py-3 text-left hover:bg-white/5 transition-colors ${
                !selectedAssetId ? 'bg-blue-500/10 border-l-2 border-l-blue-500' : 'border-l-2 border-l-transparent'
              }`}
            >
              <div className="p-1.5 bg-blue-500/20 rounded-lg">
                <Cpu className="w-4 h-4 text-blue-400" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-sm font-medium text-white/90">All Assets</div>
                <div className="text-xs text-white/40">Overview grid</div>
              </div>
            </button>

            {assets.map((asset) => (
              <div
                key={asset.id}
                className={`group flex items-center gap-3 px-4 py-3 hover:bg-white/5 transition-colors cursor-pointer ${
                  selectedAssetId === asset.id ? 'bg-blue-500/10 border-l-2 border-l-blue-500' : 'border-l-2 border-l-transparent'
                }`}
              >
                <button
                  onClick={() => { onSelect(asset.id); setIsOpen(false); }}
                  className="flex items-center gap-3 flex-1 min-w-0 text-left"
                >
                  <div className="relative">
                    <div className="p-1.5 bg-white/5 rounded-lg border border-white/10">
                      <Cpu className="w-4 h-4 text-white/60" />
                    </div>
                    <div className={`absolute -top-0.5 -right-0.5 w-2.5 h-2.5 rounded-full border-2 border-slate-900 ${
                      asset.live && Object.keys(asset.live).length > 0 ? 'bg-green-400' : 'bg-white/20'
                    }`}></div>
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-medium text-white/90 truncate">{asset.meta?.name || asset.id}</div>
                    <div className="text-xs text-white/40 truncate">{asset.meta?.type} · {asset.meta?.location || 'No location'}</div>
                  </div>
                </button>
                <button
                  onClick={(e) => { e.stopPropagation(); onRemove(asset.id); }}
                  className="p-1.5 text-white/20 hover:text-red-400 hover:bg-red-500/10 rounded-lg opacity-0 group-hover:opacity-100 transition-all"
                  title="Remove asset"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}

            {assets.length === 0 && (
              <div className="px-4 py-6 text-center text-sm text-white/40">
                No assets linked yet
              </div>
            )}
          </div>

          {/* Add Asset Button */}
          <div className="border-t border-white/5 p-2">
            <button
              onClick={() => { onAddClick(); setIsOpen(false); }}
              className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-blue-500/10 hover:bg-blue-500/20 text-blue-400 rounded-xl text-sm font-medium transition-colors"
            >
              <Plus className="w-4 h-4" /> Add New Asset
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default AssetSelector;
