import React from 'react';
import { NavLink } from 'react-router-dom';
import { LayoutDashboard, RadioReceiver, AlertOctagon, Settings } from 'lucide-react';

const navItems = [
  { path: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { path: '/sensors', label: 'Sensors', icon: RadioReceiver },
  { path: '/alerts', label: 'Alerts', icon: AlertOctagon },
  { path: '/settings', label: 'Settings', icon: Settings },
];

const Sidebar = () => {
  return (
    <aside className="w-64 flex-shrink-0 min-h-[calc(100vh-73px)] border-r border-white/5 bg-[#0b1326]/50 p-4">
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

      <div className="mt-auto pt-8">
        <div className="p-4 rounded-xl bg-gradient-to-br from-blue-900/40 to-transparent border border-blue-500/10">
          <div className="flex items-center gap-2 mb-2">
            <div className="w-2 h-2 rounded-full bg-green-400"></div>
            <span className="text-xs font-semibold text-white/80 uppercase tracking-wider">System Status</span>
          </div>
          <p className="text-sm text-white/60">All sensors are reporting normally. Network latency: 45ms.</p>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
