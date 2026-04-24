import React from 'react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import { Activity, Loader2 } from 'lucide-react';

const formatTime = (timestamp) => {
  if (!timestamp) return '';
  const d = new Date(timestamp);
  return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
};

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-slate-900/95 backdrop-blur-xl border border-white/10 rounded-xl p-3 shadow-[0_8px_32px_rgba(0,0,0,0.4)]">
      <p className="text-xs text-white/50 mb-2">{formatTime(label)}</p>
      {payload.map((entry, i) => (
        <div key={i} className="flex items-center gap-2 text-sm">
          <div className="w-2 h-2 rounded-full" style={{ backgroundColor: entry.color }} />
          <span className="text-white/70">{entry.name}:</span>
          <span className="font-semibold text-white">
            {entry.value}{entry.name === 'Temperature' ? '°C' : '%'}
          </span>
        </div>
      ))}
    </div>
  );
};

const SensorChart = ({ history = [], loading = false }) => {
  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-16 gap-3">
        <Loader2 className="w-6 h-6 text-blue-400 animate-spin" />
        <span className="text-sm text-white/50">Loading sensor history...</span>
      </div>
    );
  }

  if (history.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 gap-3">
        <Activity className="w-8 h-8 text-white/20" />
        <span className="text-sm text-white/50">No sensor history available</span>
        <span className="text-xs text-white/30">Data will appear once the device starts reporting</span>
      </div>
    );
  }

  return (
    <div className="w-full h-[280px]">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={history} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
          <defs>
            <linearGradient id="gradTemp" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#f97316" stopOpacity={0.3} />
              <stop offset="95%" stopColor="#f97316" stopOpacity={0} />
            </linearGradient>
            <linearGradient id="gradHumidity" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3} />
              <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
          <XAxis
            dataKey="timestamp"
            tickFormatter={formatTime}
            stroke="rgba(255,255,255,0.2)"
            tick={{ fill: 'rgba(255,255,255,0.4)', fontSize: 11 }}
            axisLine={{ stroke: 'rgba(255,255,255,0.05)' }}
            interval="preserveStartEnd"
            minTickGap={40}
          />
          <YAxis
            stroke="rgba(255,255,255,0.2)"
            tick={{ fill: 'rgba(255,255,255,0.4)', fontSize: 11 }}
            axisLine={{ stroke: 'rgba(255,255,255,0.05)' }}
          />
          <Tooltip content={<CustomTooltip />} />
          <Legend
            wrapperStyle={{ paddingTop: 12, fontSize: 12 }}
            formatter={(value) => <span style={{ color: 'rgba(255,255,255,0.6)' }}>{value}</span>}
          />
          <Area
            type="monotone"
            dataKey="temperature"
            name="Temperature"
            stroke="#f97316"
            strokeWidth={2}
            fill="url(#gradTemp)"
            dot={false}
            activeDot={{ r: 4, stroke: '#f97316', strokeWidth: 2, fill: '#0b1326' }}
          />
          <Area
            type="monotone"
            dataKey="humidity"
            name="Humidity"
            stroke="#3b82f6"
            strokeWidth={2}
            fill="url(#gradHumidity)"
            dot={false}
            activeDot={{ r: 4, stroke: '#3b82f6', strokeWidth: 2, fill: '#0b1326' }}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
};

export default SensorChart;
