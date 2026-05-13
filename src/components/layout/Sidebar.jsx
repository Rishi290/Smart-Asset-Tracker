import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { LayoutDashboard, RadioReceiver, AlertOctagon, Settings, User, Home, LogOut } from 'lucide-react';
import { useAuth } from '../../firebase/auth';

const navItems = [
  { path: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { path: '/sensors', label: 'Sensors', icon: RadioReceiver },
  { path: '/alerts', label: 'Alerts', icon: AlertOctagon },
  { path: '/settings', label: 'Settings', icon: Settings },
];

const Sidebar = () => {
  const { currentUser, logout } = useAuth();
  const navigate = useNavigate();

  const handleGoHome = () => {
    navigate('/');
  };

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <aside className="w-64 flex-shrink-0 min-h-[calc(100vh-73px)] border-r border-white/5 bg-[#0b1326]/50 p-4 flex flex-col">
      {/* User Profile Card */}
      {currentUser && (
        <div className="mb-6 p-4 rounded-2xl bg-gradient-to-br from-blue-900/40 to-indigo-900/20 border border-blue-500/15">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-11 h-11 rounded-full bg-gradient-to-tr from-blue-600 to-blue-400 p-[2px] flex-shrink-0">
              <div className="w-full h-full bg-[#0b1326] rounded-full flex items-center justify-center overflow-hidden">
                {currentUser.photoURL ? (
                  <img src={currentUser.photoURL} alt="Avatar" className="w-full h-full object-cover" />
                ) : (
                  <User className="w-5 h-5 text-blue-400" />
                )}
              </div>
            </div>
            <div className="min-w-0">
              <div className="text-sm font-semibold text-white/90 truncate">
                {currentUser.displayName || currentUser.email?.split('@')[0]}
              </div>
              <div className="text-xs text-white/40 truncate">{currentUser.email}</div>
            </div>
          </div>
          <div className="flex items-center gap-1.5">
            <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse"></div>
            <span className="text-xs text-green-400/80 font-medium">Online</span>
          </div>
        </div>
      )}

      {/* Navigation Links */}
      <div className="flex flex-col gap-2">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                `flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 ${
                  isActive
                    ? 'bg-blue-500/10 text-blue-400 border border-blue-500/20 shadow-[0_0_15px_rgba(59,130,246,0.1)]'
                    : 'text-white/60 hover:text-white hover:bg-white/5 border border-transparent'
                }`
              }
            >
              <Icon className="w-5 h-5" />
              <span className="font-medium">{item.label}</span>
            </NavLink>
          );
        })}
      </div>

      {/* Spacer */}
      <div className="flex-1"></div>

      {/* Bottom Section */}
      <div className="mt-auto pt-6 flex flex-col gap-3">
        {/* System Status */}
        <div className="p-4 rounded-xl bg-gradient-to-br from-blue-900/40 to-transparent border border-blue-500/10">
          <div className="flex items-center gap-2 mb-2">
            <div className="w-2 h-2 rounded-full bg-green-400"></div>
            <span className="text-xs font-semibold text-white/80 uppercase tracking-wider">System Status</span>
          </div>
          <p className="text-sm text-white/60">All sensors are reporting normally. Network latency: 45ms.</p>
        </div>

        {/* Home & Logout Buttons */}
        <button
          onClick={handleGoHome}
          className="flex items-center gap-3 px-4 py-3 rounded-xl text-white/60 hover:text-white hover:bg-white/5 border border-transparent transition-all duration-200 w-full"
        >
          <Home className="w-5 h-5" />
          <span className="font-medium">Back to Home</span>
        </button>
        <button
          onClick={handleLogout}
          className="flex items-center gap-3 px-4 py-3 rounded-xl text-red-400/70 hover:text-red-400 hover:bg-red-500/10 border border-transparent hover:border-red-500/20 transition-all duration-200 w-full"
        >
          <LogOut className="w-5 h-5" />
          <span className="font-medium">Sign Out</span>
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
