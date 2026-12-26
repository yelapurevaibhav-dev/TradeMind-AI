'use client';

import { useEffect, useState } from 'react';
import { createClientComponentClient } from '@supabase/auth-helpers-nextjs';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { TrendingUp, DollarSign, PieChart, Activity } from 'lucide-react';

interface Trade {
  id: string;
  broker_name: string;
  account_name: string;
  symbol: string;
  type: 'BUY' | 'SELL';
  quantity: number;
  entry_price: number;
  exit_price?: number;
  gross_pnl?: number;
  net_pnl?: number;
  created_at: string;
}

export default function TradingJournal() {
  const [trades, setTrades] = useState<Trade[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchTrades() {
      const supabase = createClientComponentClient();
      const { data, error } = await supabase
        .from('trades')
        .select('*')
        .order('created_at', { ascending: false });

      if (data) {
        setTrades(data);
      }
      setLoading(false);
    }

    fetchTrades();
  }, []);

  const totalPnl = trades.reduce((sum, t) => sum + (t.net_pnl || 0), 0);
  const winRate = trades.length > 0
    ? (trades.filter(t => (t.net_pnl || 0) > 0).length / trades.length) * 100
    : 0;

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 p-6 max-w-7xl mx-auto">
      <header className="border-b border-slate-700 pb-6 mb-8 flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-3">
            <Activity className="w-8 h-8 text-emerald-500" />
            Trading Journal
          </h1>
        </div>
        <div className="text-sm text-slate-400">
          Dashboard Overview
        </div>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="p-4 bg-slate-800 border border-slate-700 rounded-lg flex items-center">
          <TrendingUp className="w-8 h-8 text-emerald-400 mr-4" />
          <div>
            <p className="text-slate-400 text-sm">Net PnL</p>
            <p className="text-2xl font-bold text-slate-100">${totalPnl.toFixed(2)}</p>
          </div>
        </div>
        <div className="p-4 bg-slate-800 border border-slate-700 rounded-lg flex items-center">
          <DollarSign className="w-8 h-8 text-blue-400 mr-4" />
          <div>
            <p className="text-slate-400 text-sm">Win Rate</p>
            <p className="text-2xl font-bold text-slate-100">{winRate.toFixed(1)}%</p>
          </div>
        </div>
        <div className="p-4 bg-slate-800 border border-slate-700 rounded-lg flex items-center">
          <PieChart className="w-8 h-8 text-purple-400 mr-4" />
          <div>
            <p className="text-slate-400 text-sm">Total Trades</p>
            <p className="text-2xl font-bold text-slate-100">{trades.length}</p>
          </div>
        </div>
      </div>

      <div className="mb-8 p-6 bg-slate-800 border border-slate-700 rounded-lg">
        <h2 className="text-xl font-semibold mb-4 text-slate-200">PnL Analytics</h2>
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={trades}>
              <XAxis dataKey="created_at" stroke="#94a3b8" tickFormatter={(str) => new Date(str).toLocaleDateString()} />
              <YAxis stroke="#94a3b8" />
              <Tooltip contentStyle={{ backgroundColor: '#1e293b', borderColor: '#475569', color: '#f8fafc' }} />
              <Bar dataKey="net_pnl" fill="#10b981" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="bg-slate-800 border border-slate-700 rounded-lg overflow-hidden">
        <h2 className="text-xl font-semibold p-6 border-b border-slate-700 text-slate-200">Recent Trades</h2>
        <table className="min-w-full">
          <thead className="bg-slate-900 border-b border-slate-700">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-slate-400 uppercase">Symbol</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-slate-400 uppercase">Type</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-slate-400 uppercase">Entry</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-slate-400 uppercase">PnL</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-700">
            {trades.map((trade) => (
              <tr key={trade.id} className="hover:bg-slate-700/50">
                <td className="px-6 py-4 font-medium text-slate-200">{trade.symbol}</td>
                <td className="px-6 py-4 text-slate-300">{trade.type}</td>
                <td className="px-6 py-4 text-slate-300">${trade.entry_price}</td>
                <td className={`px-6 py-4 font-bold ${(trade.net_pnl || 0) >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                  ${(trade.net_pnl || 0).toFixed(2)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
