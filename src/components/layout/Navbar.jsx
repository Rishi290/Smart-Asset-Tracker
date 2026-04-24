import React from 'react';
import { Bell, User, Cpu, LogOut } from 'lucide-react';
import { useAuth } from '../../firebase/auth';
import AssetSelector from './AssetSelector';

const Navbar = ({ assets = [], selectedAssetId, onSelectAsset, onAddAssetClick, onRemoveAsset }) => {
  const { currentUser, logout } = useAuth();

  return (
    <nav className="sticky top-0 z-50 flex items-center justify-between px-6 py-4 bg-[#0b1326]/80 backdrop-blur-md border-b border-white/10">
      <div className="flex items-center gap-3">
        <div className="p-2 bg-blue-500/20 rounded-lg border border-blue-500/30">
          <Cpu className="w-6 h-6 text-blue-400" />
        </div>
        <div>
          <h1 className="font-bold tracking-tight text-white/90 text-xl">Asset Guardian</h1>
          <p className="text-xs text-white/50 tracking-wider uppercase font-medium">IoT Sentinel System</p>
        </div>
      </div>
      
      <div className="flex items-center gap-6">
        <AssetSelector
          assets={assets}
          selectedAssetId={selectedAssetId}
          onSelect={onSelectAsset}
          onAddClick={onAddAssetClick}
          onRemove={onRemoveAsset}
        />

        <div className="flex items-center gap-4">
          <button className="relative p-2 text-white/60 hover:text-white hover:bg-white/5 rounded-full transition-colors">
            <Bell className="w-5 h-5" />
            <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full"></span>
          </button>
          
          <div className="flex items-center gap-3 pl-4 border-l border-white/10">
            <div className="hidden md:block text-right">
              <div className="text-sm font-medium text-white/90">{currentUser?.email || 'User'}</div>
              <button onClick={() => logout()} className="text-xs text-red-400 hover:text-red-300 flex items-center gap-1 justify-end w-full mt-0.5">
                <LogOut className="w-3 h-3" /> Sign Out
              </button>
            </div>
            <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-blue-600 to-blue-400 p-[2px]">
              <div className="w-full h-full bg-[#0b1326] rounded-full flex items-center justify-center border border-black/50 overflow-hidden">
                {currentUser?.photoURL ? (
                  <img src={currentUser.photoURL} alt="Avatar" className="w-full h-full object-cover" />
                ) : (
                  <User className="w-5 h-5 text-blue-400" />
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
