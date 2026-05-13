import React from 'react';
import { Thermometer, Droplets, Activity, AlertTriangle, Shield, Lock, Unlock } from 'lucide-react';

const CardWrapper = ({ title, icon: Icon, value, unit, status, extra }) => (
  <div className="relative overflow-hidden p-6 rounded-2xl bg-slate-900/40 backdrop-blur-md border border-white/10 shadow-[0_8px_32px_rgba(0,0,0,0.2)]">
    <div className="flex items-start justify-between mb-4">
      <div className="flex items-center gap-2">
        <div className={`p-2 rounded-lg bg-white/5 border border-white/10 ${status === 'alert' ? 'text-red-400 border-red-500/30 bg-red-500/10' : status === 'safe' ? 'text-green-400 border-green-500/30 bg-green-500/10' : 'text-blue-400'}`}>
          <Icon className="w-5 h-5" />
        </div>
        <h3 className="text-sm font-medium text-white/60">{title}</h3>
      </div>
      {status === 'alert' && (
        <span className="flex items-center gap-1 text-xs font-bold text-red-400 bg-red-500/10 px-2 py-1 rounded-full border border-red-500/20">
          <AlertTriangle className="w-3 h-3" /> ALERT
        </span>
      )}
      {status === 'safe' && (
        <span className="flex items-center gap-1 text-xs font-bold text-green-400 bg-green-500/10 px-2 py-1 rounded-full border border-green-500/20">
          ✓ SECURE
        </span>
      )}
    </div>
    <div className="flex items-baseline gap-1">
      <span className="text-3xl font-semibold tracking-tight text-white">{value}</span>
      {unit && <span className="text-sm text-white/40">{unit}</span>}
    </div>
    {extra && <div className="mt-4 pt-4 border-t border-white/5">{extra}</div>}
    
    {/* Decorative gradient blur */}
    <div className={`absolute -bottom-12 -right-12 w-32 h-32 rounded-full blur-[40px] pointer-events-none ${
      status === 'alert' ? 'bg-red-500/20' : status === 'safe' ? 'bg-green-500/10' : 'bg-blue-500/10'
    }`}></div>
  </div>
);

export const TempGauge = ({ temp = 24.5, status = 'normal' }) => {
  const isNumber = typeof temp === 'number';
  return (
    <CardWrapper 
      title="Temperature" 
      icon={Thermometer} 
      value={temp} 
      unit="°C" 
      status={status}
      extra={
        isNumber ? (
          <div className="w-full bg-white/5 rounded-full h-1.5">
            <div className={`h-1.5 rounded-full ${status === 'alert' ? 'bg-red-400' : 'bg-green-400'}`} style={{ width: `${Math.min(100, Math.max(0, (temp/50)*100))}%` }}></div>
          </div>
        ) : null
      }
    />
  );
};

export const HumidityGauge = ({ humidity = 45 }) => {
  const isNumber = typeof humidity === 'number';
  return (
    <CardWrapper 
      title="Humidity" 
      icon={Droplets} 
      value={humidity} 
      unit="%" 
      extra={
        isNumber ? (
          <div className="w-full bg-white/5 rounded-full h-1.5">
            <div className="bg-blue-400 h-1.5 rounded-full" style={{ width: `${Math.min(100, Math.max(0, humidity))}%` }}></div>
          </div>
        ) : null
      }
    />
  );
};

export const MotionCard = ({ status = 'Normal' }) => (
  <CardWrapper 
    title="Motion Status" 
    icon={Activity} 
    value={status} 
    status={status === 'FALL DETECTED' || status === 'Fall Detected' ? 'alert' : 'normal'}
  />
);

export const HallSensorCard = ({ status = 'CLOSED' }) => (
  <CardWrapper 
    title="Hall Sensor" 
    icon={status === 'CLOSED' ? Lock : Unlock} 
    value={status} 
    status={status === 'OPEN' ? 'alert' : 'safe'}
    extra={
      <span className="text-xs text-white/40">
        {status === 'CLOSED' ? 'Asset enclosure is secure' : 'Enclosure may have been tampered with'}
      </span>
    }
  />
);

export const SecurityStatusCard = ({ status = 'SAFE' }) => {
  const cardStatus = status === 'SAFE' ? 'safe' : 'alert';
  return (
    <CardWrapper 
      title="Security Status" 
      icon={Shield} 
      value={status} 
      status={cardStatus}
      extra={
        <span className="text-xs text-white/40">
          {status === 'SAFE' ? 'All systems normal' :
           status === 'THEFT DETECTED' ? 'Asset left safe zone!' :
           status === 'UNSAFE' ? 'Security breach detected' :
           status}
        </span>
      }
    />
  );
};
