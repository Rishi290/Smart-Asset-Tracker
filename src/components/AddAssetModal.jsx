import React, { useState } from 'react';
import { X, Cpu, MapPin, Tag, Loader2 } from 'lucide-react';

const AddAssetModal = ({ isOpen, onClose, onAdd }) => {
  const [assetId, setAssetId] = useState('');
  const [name, setName] = useState('');
  const [type, setType] = useState('ESP32');
  const [location, setLocation] = useState('');
  const [loading, setLoading] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!assetId.trim()) return;
    setLoading(true);
    try {
      await onAdd(assetId.trim(), { name: name.trim() || assetId.trim(), type, location: location.trim() });
      setAssetId('');
      setName('');
      setType('ESP32');
      setLocation('');
      onClose();
    } catch (err) {
      console.error('Failed to add asset:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose}></div>

      {/* Modal */}
      <div className="relative w-full max-w-lg p-8 rounded-3xl bg-slate-900/80 backdrop-blur-xl border border-white/10 shadow-[0_8px_64px_rgba(0,0,0,0.5)]">
        <button onClick={onClose} className="absolute top-4 right-4 p-2 text-white/40 hover:text-white/80 hover:bg-white/5 rounded-full transition-colors">
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-3 mb-6">
          <div className="p-2.5 bg-blue-500/20 rounded-xl border border-blue-500/30">
            <Cpu className="w-6 h-6 text-blue-400" />
          </div>
          <div>
            <h3 className="text-xl font-bold text-white">Add New Asset</h3>
            <p className="text-sm text-white/50">Register an ESP32 device to your dashboard</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-sm font-medium text-white/70 mb-1.5">Asset ID <span className="text-red-400">*</span></label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Tag className="h-5 w-5 text-white/30" />
              </div>
              <input
                type="text"
                required
                className="w-full bg-[#060e20] border border-white/10 rounded-xl py-3 pl-10 pr-4 text-white placeholder-white/30 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-transparent transition-all"
                placeholder="e.g., ESP32-Alpha"
                value={assetId}
                onChange={(e) => setAssetId(e.target.value)}
              />
            </div>
            <p className="text-xs text-white/40 mt-1.5">Must match the ID your ESP32 publishes to Firebase</p>
          </div>

          <div>
            <label className="block text-sm font-medium text-white/70 mb-1.5">Display Name</label>
            <input
              type="text"
              className="w-full bg-[#060e20] border border-white/10 rounded-xl py-3 px-4 text-white placeholder-white/30 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-transparent transition-all"
              placeholder="e.g., Warehouse Sensor #1"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-white/70 mb-1.5">Device Type</label>
              <select
                className="w-full bg-[#060e20] border border-white/10 rounded-xl py-3 px-4 text-white focus:outline-none focus:ring-2 focus:ring-blue-500/50 appearance-none"
                value={type}
                onChange={(e) => setType(e.target.value)}
              >
                <option value="ESP32">ESP32</option>
                <option value="ESP8266">ESP8266</option>
                <option value="Arduino">Arduino</option>
                <option value="Raspberry Pi">Raspberry Pi</option>
                <option value="Other">Other</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-white/70 mb-1.5">Location</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <MapPin className="h-5 w-5 text-white/30" />
                </div>
                <input
                  type="text"
                  className="w-full bg-[#060e20] border border-white/10 rounded-xl py-3 pl-10 pr-4 text-white placeholder-white/30 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-transparent transition-all"
                  placeholder="e.g., Building A"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                />
              </div>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading || !assetId.trim()}
            className="w-full py-3 px-4 mt-2 bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-500 hover:to-blue-400 text-white rounded-xl font-medium shadow-[0_0_20px_rgba(59,130,246,0.3)] transition-all disabled:opacity-50 flex items-center justify-center gap-2"
          >
            {loading ? <><Loader2 className="w-4 h-4 animate-spin" /> Adding...</> : 'Add Asset'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default AddAssetModal;
