import React, { useState, useEffect } from 'react';
import { Cpu, MapPin, X, Clock, ChevronRight } from 'lucide-react';
import { useAuth } from '../../firebase/auth';

/**
 * WelcomeToast — A sleek greeting notification that slides in from the bottom-right
 * when the user logs in. Shows a greeting and a list of recently tracked assets.
 */
const WelcomeToast = ({ assets = [], onViewAsset }) => {
  const { currentUser } = useAuth();
  const [visible, setVisible] = useState(false);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    if (!currentUser) return;

    // Check if we already showed the toast this session
    const sessionKey = `welcome_shown_${currentUser.uid}`;
    if (sessionStorage.getItem(sessionKey)) return;

    // Slide in after a short delay
    const showTimer = setTimeout(() => setVisible(true), 1200);
    sessionStorage.setItem(sessionKey, 'true');

    // Auto-dismiss after 12 seconds
    const hideTimer = setTimeout(() => {
      setDismissed(true);
    }, 13200);

    return () => {
      clearTimeout(showTimer);
      clearTimeout(hideTimer);
    };
  }, [currentUser]);

  if (!currentUser || dismissed || !visible) return null;

  // Show up to 4 real assets
  const recentAssets = assets.slice(0, 4);
  const displayName = currentUser.displayName || currentUser.email?.split('@')[0] || 'User';
  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good Morning' : hour < 17 ? 'Good Afternoon' : 'Good Evening';

  return (
    <div
      className={`fixed bottom-6 right-6 z-50 w-[380px] max-w-[calc(100vw-2rem)] transition-all duration-700 ease-out ${
        visible && !dismissed
          ? 'translate-y-0 opacity-100'
          : 'translate-y-8 opacity-0 pointer-events-none'
      }`}
    >
      <div className="bg-[#0f1a2e]/95 backdrop-blur-2xl border border-white/10 rounded-2xl shadow-[0_16px_64px_rgba(0,0,0,0.6),0_0_0_1px_rgba(255,255,255,0.05)] overflow-hidden">
        {/* Header */}
        <div className="relative px-5 pt-5 pb-3">
          <button
            onClick={() => setDismissed(true)}
            className="absolute top-4 right-4 p-1 rounded-lg text-white/30 hover:text-white/70 hover:bg-white/10 transition-all"
          >
            <X className="w-4 h-4" />
          </button>
          <div className="flex items-center gap-2 mb-1">
            <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
            <span className="text-xs text-green-400/80 font-medium uppercase tracking-wider">System Online</span>
          </div>
          <h3 className="text-lg font-bold text-white/95">
            {greeting}, {displayName} 👋
          </h3>
          <p className="text-sm text-white/40 mt-0.5">
            {assets.length > 0 
              ? 'Your tracked assets are reporting normally' 
              : 'Add your first asset to start tracking'}
          </p>
        </div>

        {/* Asset List - Only show if there are assets */}
        {recentAssets.length > 0 && (
          <>
            <div className="mx-5 h-px bg-gradient-to-r from-transparent via-white/10 to-transparent" />
            <div className="px-5 py-3">
              <div className="flex items-center gap-2 mb-3">
                <Clock className="w-3.5 h-3.5 text-white/30" />
                <span className="text-xs text-white/40 font-medium uppercase tracking-wider">Recently Tracked</span>
              </div>
              <div className="space-y-1.5">
                {recentAssets.map((asset) => (
                  <button
                    key={asset.id}
                    onClick={() => {
                      onViewAsset?.(asset.id);
                      setDismissed(true);
                    }}
                    className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-white/5 transition-all group text-left"
                  >
                    <div className="p-1.5 rounded-lg bg-blue-500/10 border border-blue-500/20 flex-shrink-0">
                      <Cpu className="w-3.5 h-3.5 text-blue-400" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-medium text-white/85 truncate">{asset.meta?.name || asset.id}</div>
                      <div className="flex items-center gap-1 text-xs text-white/35">
                        <MapPin className="w-2.5 h-2.5" />
                        <span className="truncate">{asset.meta?.location || 'Unknown'}</span>
                      </div>
                    </div>
                    <ChevronRight className="w-4 h-4 text-white/15 group-hover:text-white/40 transition-colors flex-shrink-0" />
                  </button>
                ))}
              </div>
            </div>
          </>
        )}

        {/* Footer gradient */}
        <div className="h-1 bg-gradient-to-r from-blue-500 via-indigo-500 to-purple-500 opacity-60" />
      </div>
    </div>
  );
};

export default WelcomeToast;
