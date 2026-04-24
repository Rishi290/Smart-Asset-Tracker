import React from 'react';
import Navbar from './Navbar';
import Sidebar from './Sidebar';

const AppLayout = ({ children, assets, selectedAssetId, onSelectAsset, onAddAssetClick, onRemoveAsset }) => {
  return (
    <div className="flex flex-col min-h-screen bg-[#0b1326] bg-[radial-gradient(ellipse_80%_80%_at_50%_-20%,rgba(59,130,246,0.15),rgba(255,255,255,0))]">
      <Navbar
        assets={assets}
        selectedAssetId={selectedAssetId}
        onSelectAsset={onSelectAsset}
        onAddAssetClick={onAddAssetClick}
        onRemoveAsset={onRemoveAsset}
      />
      <div className="flex flex-1 overflow-hidden">
        <Sidebar />
        <main className="flex-1 overflow-y-auto p-6 md:p-8">
          {children}
        </main>
      </div>
    </div>
  );
};

export default AppLayout;
