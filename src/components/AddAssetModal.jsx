import React, { useState, useRef, useEffect, useCallback } from 'react';
import { X, Cpu, MapPin, Tag, Loader2, Navigation, Flag, ArrowRight } from 'lucide-react';
import { useGoogleMaps } from './GoogleMapsProvider';

// Geoapify Place Autocomplete input with icon
const PlacesInput = ({ value, onChange, placeholder, icon: Icon }) => {
  const [query, setQuery] = useState(value?.address || '');
  const [suggestions, setSuggestions] = useState([]);
  const [showDropdown, setShowDropdown] = useState(false);
  const [loading, setLoading] = useState(false);
  const debounceRef = useRef(null);
  const containerRef = useRef(null);
  const { apiKey } = useGoogleMaps();

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setShowDropdown(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const fetchSuggestions = useCallback((text) => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    if (!text || text.length < 2) {
      setSuggestions([]);
      setShowDropdown(false);
      return;
    }
    debounceRef.current = setTimeout(async () => {
      setLoading(true);
      try {
        const res = await fetch(
          `https://api.geoapify.com/v1/geocode/autocomplete?text=${encodeURIComponent(text)}&type=city&format=json&apiKey=${apiKey}`
        );
        const data = await res.json();
        if (data.results && data.results.length > 0) {
          setSuggestions(data.results.slice(0, 5));
          setShowDropdown(true);
        } else {
          setSuggestions([]);
          setShowDropdown(false);
        }
      } catch (err) {
        console.error('Geoapify autocomplete error:', err);
        setSuggestions([]);
      } finally {
        setLoading(false);
      }
    }, 350);
  }, [apiKey]);

  const handleSelect = (place) => {
    const address = place.formatted || place.name || '';
    setQuery(address);
    setShowDropdown(false);
    setSuggestions([]);
    onChange({
      address,
      lat: place.lat || null,
      lng: place.lon || null,
      name: place.city || place.name || address,
    });
  };

  return (
    <div className="relative" ref={containerRef}>
      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none z-10">
        <Icon className="h-5 w-5 text-white/30" />
      </div>
      <input
        type="text"
        className="w-full bg-[#060e20] border border-white/10 rounded-xl py-3 pl-10 pr-4 text-white placeholder-white/30 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-transparent transition-all"
        placeholder={placeholder}
        value={query}
        onChange={(e) => {
          setQuery(e.target.value);
          if (!e.target.value) {
            onChange(null);
            setSuggestions([]);
            setShowDropdown(false);
          } else {
            fetchSuggestions(e.target.value);
          }
        }}
        onFocus={() => {
          if (suggestions.length > 0) setShowDropdown(true);
        }}
      />
      {loading && (
        <div className="absolute inset-y-0 right-0 pr-3 flex items-center z-10">
          <Loader2 className="h-4 w-4 text-blue-400 animate-spin" />
        </div>
      )}
      {/* Autocomplete dropdown */}
      {showDropdown && suggestions.length > 0 && (
        <div className="absolute top-full left-0 right-0 mt-1 bg-[#0b1326] border border-white/10 rounded-xl shadow-2xl z-50 overflow-hidden max-h-60 overflow-y-auto">
          {suggestions.map((place, i) => (
            <button
              key={`${place.place_id || i}`}
              type="button"
              className="w-full text-left px-4 py-3 hover:bg-white/5 transition-colors flex items-start gap-3 border-b border-white/5 last:border-b-0"
              onClick={() => handleSelect(place)}
            >
              <MapPin className="w-4 h-4 text-blue-400 mt-0.5 shrink-0" />
              <div className="min-w-0">
                <div className="text-sm text-white truncate">{place.city || place.name || place.formatted}</div>
                <div className="text-xs text-white/40 truncate">{place.formatted}</div>
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

const AddAssetModal = ({ isOpen, onClose, onAdd }) => {
  const [assetId, setAssetId] = useState('');
  const [name, setName] = useState('');
  const [type, setType] = useState('ESP32');
  const [location, setLocation] = useState('');
  const [source, setSource] = useState(null);
  const [destination, setDestination] = useState(null);
  const [loading, setLoading] = useState(false);



  const handleSourceChange = useCallback((place) => setSource(place), []);
  const handleDestinationChange = useCallback((place) => setDestination(place), []);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!assetId.trim()) return;
    setLoading(true);
    try {
      await onAdd(assetId.trim(), {
        name: name.trim() || assetId.trim(),
        type,
        location: location.trim(),
        source: source ? {
          address: source.address,
          lat: source.lat,
          lng: source.lng,
          name: source.name,
        } : null,
        destination: destination ? {
          address: destination.address,
          lat: destination.lat,
          lng: destination.lng,
          name: destination.name,
        } : null,
      });
      setAssetId('');
      setName('');
      setType('ESP32');
      setLocation('');
      setSource(null);
      setDestination(null);
      onClose();
    } catch (err) {
      console.error('Failed to add asset:', err);
      alert('Error adding asset: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose}></div>

      {/* Modal */}
      <div className="relative w-full max-w-lg p-8 rounded-3xl bg-slate-900/80 backdrop-blur-xl border border-white/10 shadow-[0_8px_64px_rgba(0,0,0,0.5)] max-h-[90vh] overflow-y-auto">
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

          {/* Source & Destination Section */}
          <div className="pt-2">
            <div className="flex items-center gap-2 mb-4">
              <div className="h-px flex-1 bg-white/10"></div>
              <span className="text-xs font-semibold text-white/40 uppercase tracking-wider">Route Details</span>
              <div className="h-px flex-1 bg-white/10"></div>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-white/70 mb-1.5 flex items-center gap-1.5">
                  <Navigation className="w-3.5 h-3.5 text-green-400" />
                  Source (Origin)
                </label>
                <PlacesInput
                  value={source}
                  onChange={handleSourceChange}
                  placeholder="e.g., Mumbai, Delhi..."
                  icon={Navigation}
                />
                {source && (
                  <p className="text-xs text-green-400/70 mt-1.5 flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-green-400 inline-block"></span>
                    {source.address}
                  </p>
                )}
              </div>

              {/* Visual connector */}
              {(source || destination) && (
                <div className="flex items-center justify-center py-2">
                  <ArrowRight className="w-5 h-5 text-white/20" />
                </div>
              )}

              <div>
                <label className="block text-sm font-medium text-white/70 mb-1.5 flex items-center gap-1.5">
                  <Flag className="w-3.5 h-3.5 text-red-400" />
                  Destination
                </label>
                <PlacesInput
                  value={destination}
                  onChange={handleDestinationChange}
                  placeholder="e.g., Bangalore, Chennai..."
                  icon={Flag}
                />
                {destination && (
                  <p className="text-xs text-red-400/70 mt-1.5 flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-red-400 inline-block"></span>
                    {destination.address}
                  </p>
                )}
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
