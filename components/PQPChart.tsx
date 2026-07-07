'use client';

import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell, ReferenceLine } from 'recharts';
import { FlightOption } from '@/types';

interface PQPChartProps {
  options: FlightOption[];
  selectedId: string;
  onSelect: (id: string) => void;
  pqpTarget: number;
}

const STRATEGY_COLORS: Record<string, string> = {
  partner_airline: '#f59e0b',
  direct_united: '#3b82f6',
  award_redemption: '#a855f7',
  hybrid: '#10b981',
};

interface CustomTooltipProps {
  active?: boolean;
  payload?: Array<{
    payload: {
      id: string;
      name: string;
      pqp: number;
      cost: number;
      efficiency: number;
      pqf: number;
      strategy: string;
    };
  }>;
}

const CustomTooltip = ({ active, payload }: CustomTooltipProps) => {
  if (active && payload && payload.length) {
    const d = payload[0].payload;
    return (
      <div className="bg-slate-800 border border-slate-600 rounded-xl p-3 shadow-2xl text-xs">
        <p className="text-white font-bold mb-2">{d.name}</p>
        <div className="space-y-1">
          <div className="flex justify-between gap-4">
            <span className="text-slate-400">PQP Earned:</span>
            <span className="text-emerald-400 font-bold">{d.pqp.toLocaleString()}</span>
          </div>
          <div className="flex justify-between gap-4">
            <span className="text-slate-400">Cost:</span>
            <span className="text-blue-400 font-bold">${d.cost.toLocaleString()}</span>
          </div>
          <div className="flex justify-between gap-4">
            <span className="text-slate-400">PQP/dollar:</span>
            <span className="text-amber-400 font-bold">{d.efficiency.toFixed(2)}</span>
          </div>
          <div className="flex justify-between gap-4">
            <span className="text-slate-400">PQF Segments:</span>
            <span className="text-purple-400 font-bold">{d.pqf}</span>
          </div>
        </div>
      </div>
    );
  }
  return null;
};

export default function PQPChart({ options, selectedId, onSelect, pqpTarget }: PQPChartProps) {
  const data = options.map(opt => ({
    id: opt.id,
    name: opt.description.length > 35 ? opt.description.slice(0, 32) + '...' : opt.description,
    shortName: opt.segments[0]?.airline + ' ' + opt.strategy.split('_')[0],
    pqp: opt.totalPQP,
    cost: opt.totalPrice,
    efficiency: opt.pqpPerDollar,
    pqf: opt.totalPQF,
    strategy: opt.strategy,
  }));

  return (
    <div className="bg-slate-800/50 border border-slate-700 rounded-2xl p-5 space-y-4">
      <h3 className="text-white font-bold text-base">PQP Comparison</h3>

      {/* PQP Bar Chart */}
      <div>
        <p className="text-xs text-slate-400 mb-3">PQP Earned per Option</p>
        <ResponsiveContainer width="100%" height={180}>
          <BarChart data={data} margin={{ top: 5, right: 5, left: 5, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
            <XAxis
              dataKey="shortName"
              tick={{ fill: '#94a3b8', fontSize: 10 }}
              axisLine={{ stroke: '#334155' }}
            />
            <YAxis
              tick={{ fill: '#94a3b8', fontSize: 10 }}
              axisLine={{ stroke: '#334155' }}
              tickFormatter={v => v >= 1000 ? `${(v/1000).toFixed(0)}k` : v}
            />
            <Tooltip content={<CustomTooltip />} />
            {pqpTarget > 0 && (
              <ReferenceLine
                y={pqpTarget}
                stroke="#ef4444"
                strokeDasharray="4 4"
                label={{ value: 'Target', fill: '#ef4444', fontSize: 10, position: 'insideRight' }}
              />
            )}
            <Bar dataKey="pqp" radius={[4, 4, 0, 0]} onClick={(d: { id?: string }) => d.id && onSelect(d.id)}>
              {data.map(entry => (
                <Cell
                  key={entry.id}
                  fill={STRATEGY_COLORS[entry.strategy] || '#3b82f6'}
                  opacity={selectedId === entry.id ? 1 : 0.65}
                  cursor="pointer"
                />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Efficiency Chart */}
      <div>
        <p className="text-xs text-slate-400 mb-3">PQP Efficiency (PQP per Dollar Spent)</p>
        <ResponsiveContainer width="100%" height={150}>
          <BarChart data={data} margin={{ top: 5, right: 5, left: 5, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
            <XAxis
              dataKey="shortName"
              tick={{ fill: '#94a3b8', fontSize: 10 }}
              axisLine={{ stroke: '#334155' }}
            />
            <YAxis
              tick={{ fill: '#94a3b8', fontSize: 10 }}
              axisLine={{ stroke: '#334155' }}
            />
            <Tooltip content={<CustomTooltip />} />
            <ReferenceLine
              y={1}
              stroke="#f59e0b"
              strokeDasharray="4 4"
              label={{ value: '1.0 baseline', fill: '#f59e0b', fontSize: 9, position: 'insideRight' }}
            />
            <Bar dataKey="efficiency" radius={[4, 4, 0, 0]} onClick={(d: { id?: string }) => d.id && onSelect(d.id)}>
              {data.map(entry => (
                <Cell
                  key={entry.id}
                  fill={entry.efficiency >= 1.5 ? '#f59e0b' : entry.efficiency >= 1.0 ? '#10b981' : '#64748b'}
                  opacity={selectedId === entry.id ? 1 : 0.65}
                  cursor="pointer"
                />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Legend */}
      <div className="flex flex-wrap gap-3 text-xs">
        {Object.entries(STRATEGY_COLORS).map(([key, color]) => (
          <div key={key} className="flex items-center gap-1.5">
            <div className="w-3 h-3 rounded-sm" style={{ background: color }} />
            <span className="text-slate-400 capitalize">{key.replace('_', ' ')}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
