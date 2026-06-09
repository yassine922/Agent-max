import React, { useState } from 'react';
import { useApp } from '../context/AppContext.tsx';
import { BarChart3, TrendingUp, DollarSign, MousePointer, Target, Calendar } from 'lucide-react';

export const Analytics: React.FC = () => {
  const { dailyPerformance, platformBreakdown, analyticsSummary } = useApp();
  const [activeMetric, setActiveMetric] = useState<'reach' | 'clicks' | 'conversions' | 'spend'>('clicks');

  // SVG calculations for the trend chart
  const padding = 40;
  const chartWidth = 500;
  const chartHeight = 220;

  const getMetricValue = (item: any, metric: string): number => {
    return Number(item[metric] || 0);
  };

  const maxVal = Math.max(...dailyPerformance.map(d => getMetricValue(d, activeMetric)), 1);

  // Map dates and values to points in the SVG viewport
  const points = dailyPerformance.map((item, index) => {
    const x = padding + (index * (chartWidth - padding * 2)) / (dailyPerformance.length - 1);
    const value = getMetricValue(item, activeMetric);
    const y = chartHeight - padding - (value * (chartHeight - padding * 2)) / maxVal;
    return { x, y, label: item.date, val: value };
  });

  const pathD = points.length > 0 
    ? `M ${points[0].x} ${points[0].y} ` + points.slice(1).map(p => `L ${p.x} ${p.y}`).join(' ')
    : '';

  // Gradient area fill down to the bottom of the chart
  const areaD = points.length > 0
    ? `${pathD} L ${points[points.length - 1].x} ${chartHeight - padding} L ${points[0].x} ${chartHeight - padding} Z`
    : '';

  // Platform coloring mapping
  const platformColors: Record<string, string> = {
    Facebook: 'bg-blue-600',
    Instagram: 'bg-pink-600',
    'Google Ads': 'bg-yellow-500'
  };

  const getMetricConfig = () => {
    switch (activeMetric) {
      case 'reach':
        return { label: 'Impressions/Reach', color: 'stroke-teal-400 fill-teal-400/10' };
      case 'clicks':
        return { label: 'Total Clicks', color: 'stroke-indigo-400 fill-indigo-400/10' };
      case 'spend':
        return { label: 'Ad Spend ($)', color: 'stroke-emerald-400 fill-emerald-400/10' };
      default:
        return { label: 'Conversions', color: 'stroke-pink-400 fill-pink-400/10' };
    }
  };

  const metricConfig = getMetricConfig();

  return (
    <div className="space-y-8 animate-fade-in">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-xl font-bold text-white flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-indigo-400" />
            <span>Advanced Analytics Center</span>
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Real-time visual metrics compiled across all connected corporate channels.
          </p>
        </div>
        <div className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-900 border border-slate-800 rounded-lg text-xs font-mono text-slate-300">
          <Calendar className="w-3.5 h-3.5" />
          <span>Last 8 Days</span>
        </div>
      </div>

      {/* Grid of Metric Toggles */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { key: 'clicks', label: 'Clicks volume', icon: MousePointer, value: analyticsSummary?.totalClicks.toLocaleString() || '10,580', color: 'text-indigo-400', border: 'border-indigo-500/20' },
          { key: 'reach', label: 'Overall reach', icon: TrendingUp, value: '187K', color: 'text-teal-400', border: 'border-teal-500/20' },
          { key: 'conversions', label: 'Conversions', icon: Target, value: analyticsSummary?.totalConversions || '543', color: 'text-pink-400', border: 'border-pink-500/20' },
          { key: 'spend', label: 'Budget spend', icon: DollarSign, value: `$${analyticsSummary?.totalSpent.toLocaleString() || '4,250'}`, color: 'text-emerald-400', border: 'border-emerald-500/20' }
        ].map((met) => {
          const Icon = met.icon;
          const isActive = activeMetric === met.key;
          return (
            <button
              key={met.key}
              onClick={() => setActiveMetric(met.key as any)}
              className={`p-4 rounded-xl border text-left transition-all flex flex-col justify-between h-24 ${
                isActive 
                  ? 'bg-slate-900 border-indigo-500 shadow-md shadow-indigo-600/5' 
                  : 'bg-slate-950 border-slate-850 hover:border-slate-800'
              }`}
            >
              <div className="flex items-center gap-2">
                <span className={`p-1 bg-slate-900 border border-slate-800 rounded-md ${met.color}`}>
                  <Icon className="w-3.5 h-3.5" />
                </span>
                <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">{met.label}</span>
              </div>
              <span className="text-lg font-bold text-white mt-2 font-mono">{met.value}</span>
            </button>
          );
        })}
      </div>

      {/* Interactive Trend Chart Card */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
        <h2 className="text-sm font-bold text-white uppercase tracking-wider mb-6">
          Daily Performance: <span className="text-indigo-400">{metricConfig.label}</span>
        </h2>

        <div className="relative w-full overflow-hidden">
          {/* Responsive SVG Grid Wrapper */}
          <svg viewBox={`0 0 ${chartWidth} ${chartHeight}`} className="w-full h-auto">
            <defs>
              <linearGradient id="chartGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={activeMetric === 'spend' ? '#10b981' : activeMetric === 'reach' ? '#14b8a6' : activeMetric === 'conversions' ? '#ec4899' : '#6366f1'} stopOpacity="0.25" />
                <stop offset="100%" stopColor={activeMetric === 'spend' ? '#10b981' : activeMetric === 'reach' ? '#14b8a6' : activeMetric === 'conversions' ? '#ec4899' : '#6366f1'} stopOpacity="0.01" />
              </linearGradient>
            </defs>

            {/* Grid Lines */}
            {[0, 0.25, 0.5, 0.75, 1].map((ratio, i) => {
              const y = padding + ratio * (chartHeight - padding * 2);
              return (
                <line 
                  key={i}
                  x1={padding} 
                  y1={y} 
                  x2={chartWidth - padding} 
                  y2={y} 
                  stroke="#334155" 
                  strokeWidth="0.5" 
                  strokeDasharray="4 4"
                />
              );
            })}

            {/* Custom SVG line and Area drawing */}
            {points.length > 0 && (
              <>
                {/* Area Gradient */}
                <path d={areaD} fill="url(#chartGrad)" />
                {/* Visual line */}
                <path 
                  d={pathD} 
                  fill="none" 
                  className={metricConfig.color.split(' ')[0]} 
                  strokeWidth="2" 
                />
                
                {/* Dot markers */}
                {points.map((p, idx) => (
                  <g key={idx}>
                    <circle 
                      cx={p.x} 
                      cy={p.y} 
                      r="4" 
                      className={activeMetric === 'spend' ? 'fill-emerald-400' : activeMetric === 'reach' ? 'fill-teal-400' : activeMetric === 'conversions' ? 'fill-pink-400' : 'fill-indigo-400'} 
                    />
                    <circle 
                      cx={p.x} 
                      cy={p.y} 
                      r="7" 
                      fill="none" 
                      className={activeMetric === 'spend' ? 'stroke-emerald-400/40' : activeMetric === 'reach' ? 'stroke-teal-400/40' : activeMetric === 'conversions' ? 'stroke-pink-400/40' : 'stroke-indigo-400/40'} 
                      strokeWidth="1.5" 
                    />
                  </g>
                ))}
              </>
            )}

            {/* X Axis Date labels */}
            {points.map((p, idx) => (
              <text 
                key={idx}
                x={p.x} 
                y={chartHeight - 15} 
                fill="#94a3b8" 
                fontSize="8.5" 
                textAnchor="middle"
                className="font-mono font-medium"
              >
                {p.label}
              </text>
            ))}

            {/* Y Axis Max Label */}
            <text 
              x={padding - 5} 
              y={padding + 5} 
              fill="#94a3b8" 
              fontSize="8" 
              textAnchor="end"
              className="font-mono font-medium"
            >
              {Math.round(maxVal)}
            </text>
            <text 
              x={padding - 5} 
              y={chartHeight - padding + 5} 
              fill="#94a3b8" 
              fontSize="8" 
              textAnchor="end"
              className="font-mono font-medium"
            >
              0
            </text>
          </svg>
        </div>
      </div>

      {/* Platform break-down shares & channels performance overview */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Platforms Budget and conversion shares */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 lg:col-span-1">
          <h3 className="text-sm font-bold text-white uppercase tracking-wider mb-5">Platform Shares</h3>
          
          <div className="space-y-6">
            {platformBreakdown.map((plat) => {
              const bgColour = platformColors[plat.platform] || 'bg-slate-600';
              const clickShare = Math.round((plat.conversions / (analyticsSummary?.totalConversions || 1)) * 100);
              
              return (
                <div key={plat.platform} className="space-y-2">
                  <div className="flex justify-between items-center text-xs">
                    <span className="font-bold text-white flex items-center gap-1.5">
                      <span className={`w-2.5 h-2.5 rounded-full ${bgColour}`}></span>
                      {plat.platform}
                    </span>
                    <span className="text-slate-400 font-mono font-semibold">{clickShare}% conversions</span>
                  </div>
                  
                  <div className="h-2 w-full bg-slate-800 rounded-full overflow-hidden">
                    <div className={`h-full ${bgColour}`} style={{ width: `${clickShare}%` }}></div>
                  </div>
                  
                  <div className="flex justify-between items-center text-[10px] text-slate-400 font-mono pt-1">
                    <span>spend: ${plat.spend}</span>
                    <span>conv: {plat.conversions}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Detailed Performance Data Table */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 lg:col-span-2 overflow-hidden">
          <h3 className="text-sm font-bold text-white uppercase tracking-wider mb-5">Historical Channel Logs</h3>
          
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-850 text-slate-400 font-mono uppercase tracking-wider pb-3">
                  <th className="py-2.5 font-semibold">Channel</th>
                  <th className="py-2.5 font-semibold">Spend</th>
                  <th className="py-2.5 font-semibold">Reach</th>
                  <th className="py-2.5 font-semibold">Clicks</th>
                  <th className="py-2.5 font-semibold">Convers.</th>
                  <th className="py-2.5 font-semibold">CAC</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-850">
                {platformBreakdown.map((plat, idx) => {
                  const cac = (plat.spend / (plat.conversions || 1)).toFixed(2);
                  return (
                    <tr key={idx} className="hover:bg-slate-950/40 transition-colors">
                      <td className="py-3 font-semibold text-white">{plat.platform}</td>
                      <td className="py-3 font-mono text-slate-300">${plat.spend}</td>
                      <td className="py-3 font-mono text-slate-300">{(plat.reach / 1000).toFixed(1)}k</td>
                      <td className="py-3 font-mono text-slate-300">{plat.clicks.toLocaleString()}</td>
                      <td className="py-3 font-mono text-emerald-400 font-semibold">{plat.conversions}</td>
                      <td className="py-3 font-mono text-indigo-400 font-bold">${cac}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

      </div>
    </div>
  );
};
