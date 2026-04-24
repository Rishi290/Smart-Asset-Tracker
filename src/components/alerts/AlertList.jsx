import React from 'react';
import { AlertOctagon, AlertTriangle, Info, CheckCircle2, Loader2, BellOff } from 'lucide-react';

const severityConfig = {
  critical: {
    icon: AlertOctagon,
    bg: 'bg-red-500/10',
    text: 'text-red-400',
    border: 'border-red-500/20',
    dot: 'bg-red-500',
  },
  warning: {
    icon: AlertTriangle,
    bg: 'bg-amber-500/10',
    text: 'text-amber-400',
    border: 'border-amber-500/20',
    dot: 'bg-amber-500',
  },
  info: {
    icon: Info,
    bg: 'bg-blue-500/10',
    text: 'text-blue-400',
    border: 'border-blue-500/20',
    dot: 'bg-blue-500',
  },
};

const formatTimestamp = (ts) => {
  if (!ts) return '';
  const d = new Date(ts);
  const now = new Date();
  const diffMs = now - d;
  const diffHrs = diffMs / (1000 * 60 * 60);

  if (diffHrs < 1) {
    const mins = Math.round(diffMs / (1000 * 60));
    return `${mins}m ago`;
  }
  if (diffHrs < 24) {
    return `${Math.round(diffHrs)}h ago`;
  }
  return d.toLocaleDateString([], { month: 'short', day: 'numeric' });
};

/**
 * AlertList — renders a list of alerts.
 * @param {Object} props
 * @param {Array} props.alerts - Alert objects from Firebase
 * @param {boolean} props.loading
 * @param {Function} props.onResolve - Called with alertId when user clicks Resolve
 * @param {boolean} props.compact - If true, shows a minimal version (for dashboard sidebar)
 * @param {number} props.maxItems - Max items to show (defaults to all)
 */
const AlertList = ({ alerts = [], loading = false, onResolve, compact = false, maxItems }) => {
  if (loading) {
    return (
      <div className="flex items-center justify-center py-8 gap-2 text-white/40">
        <Loader2 className="w-4 h-4 animate-spin" />
        <span className="text-sm">Loading alerts...</span>
      </div>
    );
  }

  const displayed = maxItems ? alerts.slice(0, maxItems) : alerts;

  if (displayed.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-8 gap-2">
        <BellOff className="w-6 h-6 text-white/20" />
        <span className="text-sm text-white/40">No alerts recorded</span>
      </div>
    );
  }

  // ── Compact mode (dashboard sidebar) ──
  if (compact) {
    return (
      <div className="space-y-2.5">
        {displayed.map((alert) => {
          const cfg = severityConfig[alert.severity] || severityConfig.info;
          return (
            <div
              key={alert.id}
              className={`flex items-start gap-3 text-sm ${alert.resolved ? 'opacity-40' : ''}`}
            >
              <div className={`w-1.5 h-1.5 rounded-full mt-1.5 flex-shrink-0 ${cfg.dot}`} />
              <div className="flex-1 min-w-0">
                <p className={`truncate ${cfg.text}`}>{alert.message}</p>
                <span className="text-xs text-white/30">{formatTimestamp(alert.timestamp)}</span>
              </div>
            </div>
          );
        })}
      </div>
    );
  }

  // ── Full mode (Alerts page table) ──
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left border-collapse">
        <thead>
          <tr className="border-b border-white/10 bg-white/5">
            <th className="px-6 py-4 text-xs font-semibold text-white/50 uppercase tracking-wider">Severity</th>
            <th className="px-6 py-4 text-xs font-semibold text-white/50 uppercase tracking-wider">Time</th>
            <th className="px-6 py-4 text-xs font-semibold text-white/50 uppercase tracking-wider">Type</th>
            <th className="px-6 py-4 text-xs font-semibold text-white/50 uppercase tracking-wider">Message</th>
            <th className="px-6 py-4 text-xs font-semibold text-white/50 uppercase tracking-wider text-right">Action</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-white/5">
          {displayed.map((alert) => {
            const cfg = severityConfig[alert.severity] || severityConfig.info;
            const Icon = cfg.icon;
            return (
              <tr
                key={alert.id}
                className={`hover:bg-white/5 transition-colors ${alert.resolved ? 'opacity-40' : ''}`}
              >
                <td className="px-6 py-4">
                  <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border ${cfg.bg} ${cfg.text} ${cfg.border}`}>
                    <Icon className="w-3 h-3" />
                    {(alert.severity || 'info').toUpperCase()}
                  </span>
                </td>
                <td className="px-6 py-4 text-sm text-white/60 whitespace-nowrap">
                  {formatTimestamp(alert.timestamp)}
                </td>
                <td className="px-6 py-4">
                  <span className="text-xs font-medium text-white/50 bg-white/5 px-2 py-1 rounded-md uppercase">
                    {alert.type || '—'}
                  </span>
                </td>
                <td className="px-6 py-4 text-sm text-white/90">{alert.message}</td>
                <td className="px-6 py-4 text-right">
                  {alert.resolved ? (
                    <span className="flex items-center justify-end gap-1 text-xs text-green-400/70">
                      <CheckCircle2 className="w-3 h-3" /> Resolved
                    </span>
                  ) : (
                    <button
                      onClick={() => onResolve?.(alert.id)}
                      className="text-xs font-medium text-blue-400 hover:text-blue-300 transition-colors"
                    >
                      Resolve
                    </button>
                  )}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
};

export default AlertList;
